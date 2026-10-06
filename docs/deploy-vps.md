# Deploy lên VPS

Site chạy trên VPS bằng Docker: container `app` (Next.js standalone, cổng 3000 nội bộ) đứng sau `caddy` (cổng 80/443, tự cấp và gia hạn HTTPS).

```
PR / push ─▶ check: lint, typecheck, format:check, test (Node theo .nvmrc)
               └─▶ image: docker build (chạy npm run build) ── PR dừng ở đây
                     └─▶ (chỉ push main) đẩy ghcr.io/phucphucc/eneden:{latest,sha-…}
                           └─▶ deploy: SSH vào VPS, copy compose + Caddyfile, pull, up -d --wait
```

- `Dockerfile`: build 3 tầng, image chạy bằng user `node`.
- `deploy/docker-compose.yml`, `deploy/Caddyfile`: được workflow copy sang `/opt/eneden` mỗi lần deploy.
- `.github/workflows/ci.yml`: workflow **CI/CD**. Job `deploy` chỉ chạy khi `check` và `image` đều xanh trên `main`, dùng environment `production`, và báo lỗi nếu container `app` không lên `healthy` trong 120 giây. Bấm tay được ở tab Actions (Run workflow).
- Nên bật branch protection cho `main` (Settings → Branches), bắt buộc check **Lint, typecheck, format, test** và **Build image** pass trước khi merge PR.

## Bí mật nằm ở đâu

| Giá trị                                                      | Nơi lưu                              | Lý do                                           |
| ------------------------------------------------------------ | ------------------------------------ | ----------------------------------------------- |
| `NEXT_PUBLIC_*` (Firebase web, Cloudinary)                   | GitHub → Settings → Secrets          | Được nhúng vào bundle lúc build (vốn công khai) |
| `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_PORT` (tuỳ chọn) | GitHub → Settings → Secrets          | Để Actions SSH vào VPS                          |
| `AI_MODEL_API_KEY`, `DOMAIN`                                 | `/opt/eneden/.env` trên VPS          | Chỉ server cần, không rời VPS                   |
| Service account Firebase Admin                               | `/opt/eneden/firebase-adminsdk.json` | Mount read-only vào container                   |

Thêm Secrets cần quyền **admin** trên repo GitHub. `AI_MODEL_API_KEY` và service account **không** cần lưu trên GitHub; workflow không đọc chúng.

## Cài VPS lần đầu (Ubuntu/Debian)

1. Cài Docker: `curl -fsSL https://get.docker.com | sh`.
2. Tạo user deploy và SSH key riêng cho Actions:

   ```bash
   adduser --disabled-password --gecos "" deploy
   usermod -aG docker deploy
   mkdir -p /opt/eneden && chown deploy:deploy /opt/eneden
   ```

   Trên máy cá nhân, tạo cặp key riêng cho Actions (tách khỏi key cá nhân để thu hồi được bất cứ lúc nào):

   ```bash
   ssh-keygen -t ed25519 -f ~/.ssh/eneden-deploy -N "" -C "github-actions-eneden"
   # cài public key cho user deploy (đăng nhập bằng root như bình thường)
   cat ~/.ssh/eneden-deploy.pub | ssh root@<IP_VPS> \
     'install -d -m 700 -o deploy -g deploy /home/deploy/.ssh &&
      cat >> /home/deploy/.ssh/authorized_keys &&
      chown deploy:deploy /home/deploy/.ssh/authorized_keys &&
      chmod 600 /home/deploy/.ssh/authorized_keys'
   # thử: phải in ra bảng container (rỗng cũng được), không hỏi mật khẩu
   ssh -i ~/.ssh/eneden-deploy deploy@<IP_VPS> docker ps
   ```

   Rồi lưu private key vào secret `VPS_SSH_KEY` (cần admin repo), kèm `VPS_HOST` và `VPS_USER`:

   ```bash
   gh secret set VPS_SSH_KEY --repo PhucPhucc/Eneden < ~/.ssh/eneden-deploy
   gh secret set VPS_HOST --repo PhucPhucc/Eneden --body "<IP_VPS>"
   gh secret set VPS_USER --repo PhucPhucc/Eneden --body "deploy"
   ```

   Hoặc trên web: Settings → Secrets and variables → Actions → New repository secret, dán toàn bộ nội dung `cat ~/.ssh/eneden-deploy` (gồm cả dòng `-----BEGIN…` và `-----END…`).

3. Mở firewall cổng 22, 80, 443 (`ufw allow OpenSSH && ufw allow 80,443/tcp && ufw allow 443/udp && ufw enable`).
4. Tạo file bí mật:

   ```bash
   cd /opt/eneden
   nano .env              # điền theo mẫu deploy/.env.example
   chmod 600 .env
   # copy firebase-adminsdk.json từ máy cá nhân: scp firebase-adminsdk.json deploy@VPS:/opt/eneden/
   chown 1000:1000 firebase-adminsdk.json && chmod 600 firebase-adminsdk.json
   ```

   Container chạy bằng uid 1000 (`node`), nên file service account phải thuộc uid 1000.

5. Lưu `NEXT_PUBLIC_*` thành Secrets của repo (cần admin), từ máy có `.env.local`:

   ```bash
   grep -E '^NEXT_PUBLIC_(FIREBASE|CLOUDINARY)_' .env.local > /tmp/eneden-vars.env
   echo 'NEXT_PUBLIC_SITE_URL=https://eneden.id.vn' >> /tmp/eneden-vars.env
   gh secret set -f /tmp/eneden-vars.env --repo PhucPhucc/Eneden
   rm /tmp/eneden-vars.env
   ```

6. Push `main` (hoặc Run workflow **CI/CD** trên `main`). Khi xong, trên VPS `docker compose ps` phải thấy `app` ở trạng thái `(healthy)`. Log của `caddy` báo lỗi chứng chỉ ở bước này là bình thường, vì domain vẫn đang trỏ về Vercel.
   Xem thử site trên VPS trước khi đổi DNS, qua SSH tunnel tới container (rồi mở `http://localhost:8080/vi`):

   ```bash
   APP_IP=$(ssh deploy@<IP_VPS> "docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' eneden-app-1")
   ssh -N -L 8080:$APP_IP:3000 deploy@<IP_VPS>
   ```

7. Trỏ DNS sang VPS. Nameserver của `eneden.id.vn` hiện là Vercel DNS, nên sửa trong Vercel:
   - Project → Settings → Domains: gỡ `eneden.id.vn` và `www.eneden.id.vn` khỏi project.
   - Vercel → Domains → `eneden.id.vn` → DNS Records: thêm `A` cho `@` và `www` về IP VPS (giữ nguyên các bản ghi MX/TXT khác nếu có).
   - Chờ DNS đổi (TTL 30 phút), xem `docker compose logs -f caddy` tới khi có `certificate obtained successfully`. Nếu Caddy đã ngừng thử, chạy `docker compose restart caddy`.

   Nếu sau này chuyển DNS sang Cloudflare, để **DNS only** (mây xám) để Caddy lấy được chứng chỉ; nếu bật proxy, IP thật của người dùng nằm ở `CF-Connecting-IP` chứ không phải `X-Forwarded-For`.

8. Trong Vercel project → Settings → Git: Disconnect để push không còn build song song trên Vercel. Giữ project vài ngày làm đường lui (gắn lại domain là quay về Vercel), sau đó mới xoá. Đừng xoá cả domain khỏi tài khoản Vercel khi nameserver còn trỏ về Vercel DNS.

## Vận hành

```bash
cd /opt/eneden
docker compose ps                 # trạng thái, health
docker compose logs -f app        # log Next.js
docker compose logs -f caddy      # log HTTPS/proxy
```

Rollback: đặt `ENEDEN_IMAGE=ghcr.io/phucphucc/eneden:sha-<commit đầy đủ>` trong `.env`, rồi `docker compose up -d`. Xoá dòng đó để quay về `latest`.

Đổi `AI_MODEL_API_KEY`: sửa `.env`, rồi `docker compose up -d` (không cần build lại). Đổi bất kỳ `NEXT_PUBLIC_*` nào: sửa Secret trên GitHub và chạy lại workflow, vì giá trị nằm sẵn trong image.

Build thử ở máy cá nhân: `docker build --build-arg NEXT_PUBLIC_FIREBASE_API_KEY=… -t eneden:local .`.

## Lưu ý

- Rate limit của `/api/contact` và `/api/chat` nằm trong bộ nhớ một container, khởi động lại là reset.
- Firestore rules vẫn deploy bằng `npm run firebase:deploy:rules` như cũ.
