# Deploy lên VPS

Site chạy trên VPS bằng Docker: container `app` (Next.js standalone, cổng 3000 nội bộ) đứng sau `caddy` (cổng 80/443, tự cấp và gia hạn HTTPS).

```
push main ─▶ GitHub Actions: build image ─▶ ghcr.io/phucphucc/eneden:{latest,sha-…}
                              └─▶ SSH vào VPS: copy compose + Caddyfile, docker compose pull && up -d
```

- `Dockerfile`: build 3 tầng, image chạy bằng user `node`.
- `deploy/docker-compose.yml`, `deploy/Caddyfile`: được workflow copy sang `/opt/eneden` mỗi lần deploy.
- `.github/workflows/deploy.yml`: chạy khi push `main` hoặc bấm tay (Run workflow).

## Bí mật nằm ở đâu

| Giá trị                                                      | Nơi lưu                              | Lý do                                          |
| ------------------------------------------------------------ | ------------------------------------ | ---------------------------------------------- |
| `NEXT_PUBLIC_*` (Firebase web, Cloudinary)                   | GitHub → Settings → Variables        | Được nhúng vào bundle lúc build, vốn công khai |
| `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`, `VPS_PORT` (tuỳ chọn) | GitHub → Settings → Secrets          | Để Actions SSH vào VPS                         |
| `AI_MODEL_API_KEY`, `DOMAIN`                                 | `/opt/eneden/.env` trên VPS          | Chỉ server cần, không rời VPS                  |
| Service account Firebase Admin                               | `/opt/eneden/firebase-adminsdk.json` | Mount read-only vào container                  |

Thêm Variables/Secrets cần quyền **admin** trên repo GitHub.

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

5. Trỏ DNS: bản ghi `A` cho `@` và `www` về IP VPS. Nếu dùng Cloudflare, để **DNS only** (mây xám) lần đầu để Caddy lấy được chứng chỉ; nếu bật proxy, IP thật của người dùng nằm ở `CF-Connecting-IP` chứ không phải `X-Forwarded-For`.
6. Chạy workflow **Deploy to VPS** (push `main` hoặc Run workflow).

## Vận hành

```bash
cd /opt/eneden
docker compose ps                 # trạng thái, health
docker compose logs -f app        # log Next.js
docker compose logs -f caddy      # log HTTPS/proxy
```

Rollback: đặt `ENEDEN_IMAGE=ghcr.io/phucphucc/eneden:sha-<commit đầy đủ>` trong `.env`, rồi `docker compose up -d`. Xoá dòng đó để quay về `latest`.

Đổi `AI_MODEL_API_KEY`: sửa `.env`, rồi `docker compose up -d` (không cần build lại). Đổi bất kỳ `NEXT_PUBLIC_*` nào: sửa Variables trên GitHub và chạy lại workflow, vì giá trị nằm sẵn trong image.

Build thử ở máy cá nhân: `docker build --build-arg NEXT_PUBLIC_FIREBASE_API_KEY=… -t eneden:local .`.

## Lưu ý

- Rate limit của `/api/contact` và `/api/chat` nằm trong bộ nhớ một container, khởi động lại là reset.
- Firestore rules vẫn deploy bằng `npm run firebase:deploy:rules` như cũ.
