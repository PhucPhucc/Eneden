# Vietnam Red List — ĐBSCL Wildlife Website

Website song ngữ (Việt/Anh) giáo dục về các loài động vật Sách Đỏ ở Đồng bằng sông Cửu Long.  
Stack: **Next.js 14 · Express · PostgreSQL · Prisma · Cloudinary**

> **Đọc [`AGENTS.md`](./AGENTS.md) trước khi code** — đó là nguồn sự thật duy nhất về architecture, stack, và quy tắc code.

---

## Yêu cầu cài đặt

| Công cụ | Phiên bản tối thiểu | Link |
|---|---|---|
| Node.js | 22+ | https://nodejs.org |
| Docker Desktop | bất kỳ | https://www.docker.com/products/docker-desktop |
| Git | bất kỳ | https://git-scm.com |

---

## Lần đầu setup (copy-paste toàn bộ)

```bash
# 1. Clone và cài dependencies
git clone git@github.com:PhucPhucc/Eneden.git && cd Eneden
npm install

# 2. Tạo file env
cp BE/.env.example BE/.env        # rồi sửa JWT_SECRET
cp FE/.env.example FE/.env.local

# 3. Bật DB 
docker compose up -d # chạy docker compose kéo progreSQL về máy. -d để chạy ngầm 
docker compose down -v # tắt database và xoá data, nếu không muốn xoá data thì bỏ -d

# 4 migrate + seed 
# trong /BE để tạo DB, 1 lần 
cd /BE
npx prisma migrate dev --name init
npx prisma generate
npx prisma db seed

# 4. Chạy cả FE lẫn BE
cd .. # về lại root, chạy cả BE và FE cùng lúc. 
npm run dev
```

Sau lần đầu, mỗi ngày chỉ cần:

```bash
docker compose up -d  # nếu Docker chưa chạy
npm run dev
```

---

## Tất cả scripts (chạy từ root)

### 🚀 Dev

| Lệnh | Mô tả |
|---|---|
| `npm run dev` | Chạy cả FE + BE song song |
| `npm run dev:fe` | Chỉ Frontend → http://localhost:3000 |
| `npm run dev:be` | Chỉ Backend → http://localhost:3001 |

### 🐳 Docker

| Lệnh | Mô tả |
|---|---|
| `npm run docker:up` | Bật PostgreSQL + Adminer (chạy nền) |
| `npm run docker:down` | Tắt containers (giữ data) |
| `npm run docker:reset` | Tắt + xoá data + bật lại |
| `npm run docker:logs` | Xem log PostgreSQL |

### 🗄️ Database

| Lệnh | Mô tả |
|---|---|
| `npm run db:migrate` | Chạy Prisma migrate dev |
| `npm run db:seed` | Seed 3 loài mẫu |
| `npm run db:studio` | Mở Prisma Studio (GUI xem DB) |
| `npm run db:reset` | Reset toàn bộ: xoá data → migrate → seed |

### 🏗️ Build & Lint

| Lệnh | Mô tả |
|---|---|
| `npm run build` | Build cả FE + BE |
| `npm run build:fe` | Build Frontend |
| `npm run build:be` | Build Backend |
| `npm run lint` | ESLint Frontend |
| `npm run typecheck` | TypeScript check Frontend |

### ⚡ Setup 1 lệnh

| Lệnh | Mô tả |
|---|---|
| `npm run setup` | `install` → `docker:up` → `db:migrate` → `db:seed` |

---

## Docker containers

Lệnh `npm run docker:up` bật 2 container:

| Container | Mục đích | Địa chỉ |
|---|---|---|
| `eneden-db` | PostgreSQL 16 | `localhost:5432` |
| `eneden-adminer` | GUI quản lý DB | http://localhost:8080 |

**Đăng nhập Adminer** (xem/sửa DB trên browser):

| Trường | Giá trị |
|---|---|
| System | PostgreSQL |
| Server | `db` |
| Username | `eneden` |
| Password | `eneden` |
| Database | `eneden_db` |

---

## Cấu hình môi trường

### Backend — `BE/.env`

```env
DATABASE_URL=postgresql://eneden:eneden@localhost:5432/eneden_db
JWT_SECRET=change-this-to-a-random-string
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
PORT=3001
FRONTEND_URL=http://localhost:3000
```

### Frontend — `FE/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

> File `.env.example` đã có sẵn trong cả 2 workspace, chỉ cần `cp` và sửa.

---

## Cấu trúc repo

```
/
├── FE/                  # Next.js 14 App Router + TypeScript
├── BE/                  # Express + Prisma + PostgreSQL
├── docker-compose.yml   # PostgreSQL + Adminer
├── package.json         # npm workspaces root + tất cả scripts
├── AGENTS.md            # Spec đầy đủ cho AI agent và dev
└── README.md
```

---

## Gặp lỗi?

**`Cannot connect to database`** — kiểm tra Docker đang chạy:
```bash
docker compose ps
# eneden-db phải ở trạng thái "healthy"
```

**`Port 5432 already in use`** — máy đang chạy Postgres native:
```bash
sudo lsof -i :5432
# tắt service đó, hoặc đổi port trong docker-compose.yml thành 5433
# và cập nhật DATABASE_URL trong BE/.env
```

**`Module not found` khi chạy BE** — `BE/src/` chưa đầy đủ. Xem hướng dẫn trong `AGENTS.md`.

**Reset DB sạch:**
```bash
npm run db:reset
```
