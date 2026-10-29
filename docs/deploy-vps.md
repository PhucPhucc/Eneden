# Deploy lên VPS

Site chạy trên VPS bằng Docker: container `app` (Next.js standalone, cổng 3000 nội bộ) đứng sau `caddy` (cổng 80/443, tự cấp và gia hạn HTTPS).

```
PR / push ─┬─▶ check: lint, typecheck, format:check, test (Node theo .nvmrc)
           └─▶ build: next build trên runner → docker buildx build ── PR dừng ở đây
                 └─▶ (chỉ push main) đẩy ghcr.io/phucphucc/eneden:sha-…
check + build xanh trên main ─▶ deploy: SSH vào VPS, copy compose + Caddyfile,
                                pull đúng sha-…, up -d --wait, rồi gắn tag latest
```

- `check` và `build` chạy song song. `node_modules`, `.next/cache` và cache của ESLint/Prettier/tsc được lưu trong Actions cache, nên lần chạy sau chỉ làm lại phần đã đổi. Chỉ `main` ghi `.next/cache`; PR dùng lại cache của `main`.
- `Dockerfile`: chỉ đóng gói bản standalone đã build sẵn (`.next/standalone`, `.next/static`, `public`), image chạy bằng user `node`. Docker không cài npm hay build gì.
- Image được build tái lập (`SOURCE_DATE_EPOCH=0` + `rewrite-timestamp=true`), các layer xếp từ ít đổi đến hay đổi: `node_modules` → `public` → server → `.next/static`. Layer nào không đổi nội dung thì giữ nguyên digest, nên GHCR không nhận lại và VPS không tải lại nó: deploy thường chỉ phải tải vài MB phần server/static thay vì toàn bộ image (đường GHCR → VPS chậm, khoảng 0,3 MB/s).
- `.github/actions/setup`: composite action dùng chung cho `check` và `build` (Node theo `.nvmrc`, khôi phục `node_modules`, chỉ `npm ci` khi lockfile đổi).
- `deploy/docker-compose.yml`, `deploy/Caddyfile`: được workflow copy sang `/opt/eneden` mỗi lần deploy.
- `.github/workflows/ci.yml`: workflow **CI/CD**. Job `deploy` chỉ chạy khi `check` và `build` đều xanh trên `main`, dùng environment `production`, deploy đúng image `sha-<commit>` của lần chạy đó và báo lỗi nếu container `app` không lên `healthy` trong 120 giây. Tag `latest` chỉ được dời sang image mới sau khi deploy thành công. Bấm tay được ở tab Actions (Run workflow).
- Push chỉ đổi `docs/**` hoặc file `*.md` lên `main` không chạy workflow (PR thì luôn chạy).
- Nên bật branch protection cho `main` (Settings → Branches), bắt buộc check **Lint, typecheck, format, test** và **Build** pass trước khi merge PR.

## Bí mật nằm ở đâu

| Giá trị                                                      | Nơi lưu                              | Lý do                                           |
| ------------------------------------------------------------ | ------------------------------------ | ----------------------------------------------- |
| `NEXT_PUBLIC_*` (Firebase web, Cloudinary)                   | GitHub → Settings → Secrets          | Được nhúng vào bundle lúc build (vốn công khai) |
| `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_PORT` (tuỳ chọn) | GitHub → Settings → Secrets          | Để Actions SSH vào VPS                          |
| `VPS_KNOWN_HOSTS` (tuỳ chọn, nên có)                         | GitHub → Settings → Secrets          | Ghim host key của VPS                           |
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

   Nên ghim host key để workflow không tin bừa máy chủ mỗi lần chạy (bỏ qua thì workflow tự `ssh-keyscan`):

   ```bash
   ssh-keyscan <IP_VPS> | gh secret set VPS_KNOWN_HOSTS --repo PhucPhucc/Eneden
   ```

3. Mở firewall cổng 22, 80, 443 (`ufw allow OpenSSH && ufw allow 80,443/tcp && ufw allow 443/udp && ufw enable`).
4. Tạo file bí mật:

   ```bash
   cd /opt/eneden
   nano .env              # điền theo mẫu deploy/.env.example
   chown deploy:deploy .env && chmod 600 .env
   # copy firebase-adminsdk.json từ máy cá nhân: scp firebase-adminsdk.json deploy@VPS:/opt/eneden/
   chown 1000:1000 firebase-adminsdk.json && chmod 600 firebase-adminsdk.json
   ```

   Container chạy bằng uid 1000 (`node`), nên file service account phải thuộc uid 1000. Còn `.env` do lệnh `docker compose` của user `deploy` đọc, nên phải thuộc `deploy`; nếu tạo bằng root mà quên `chown`, bước deploy sẽ lỗi `open /opt/eneden/.env: permission denied`.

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

Rollback: trong tab Actions, mở run **CI/CD** của commit cũ còn tốt, bấm **Re-run** job **Deploy to VPS**. Job deploy lại đúng image `sha-<commit>` đó và dời `latest` về nó. Làm tay trên VPS thì `ENEDEN_IMAGE=ghcr.io/phucphucc/eneden:sha-<commit đầy đủ> docker compose up -d`. Lần deploy kế tiếp từ Actions luôn ghi đè lựa chọn này, kể cả khi `ENEDEN_IMAGE` nằm trong `.env`.

Đổi `AI_MODEL_API_KEY`: sửa `.env`, rồi `docker compose up -d` (không cần build lại). Đổi bất kỳ `NEXT_PUBLIC_*` nào: sửa Secret trên GitHub và chạy lại workflow, vì giá trị nằm sẵn trong image.

Build thử ở máy cá nhân: `npm run build && docker build -t eneden:local .` (`next build` đọc `NEXT_PUBLIC_*` từ `.env.local`; `.dockerignore` chặn mọi file `.env*` lọt vào image).

## Lưu ý

- Rate limit của `/api/contact` và `/api/chat` nằm trong bộ nhớ một container, khởi động lại là reset.
- Firestore rules vẫn deploy bằng `npm run firebase:deploy:rules` như cũ.
