import type { CollectionConfig } from "payload";

export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  admin: {
    useAsTitle: "email",
    group: "Hệ thống",
    description: "Tài khoản cho Content Team đăng nhập CMS.",
  },
  labels: { singular: "Thành viên", plural: "Thành viên" },
  fields: [
    { name: "name", type: "text", label: "Họ tên" },
    {
      name: "role",
      type: "select",
      label: "Vai trò",
      defaultValue: "content",
      options: [
        { label: "Admin", value: "admin" },
        { label: "Content Team", value: "content" },
      ],
    },
  ],
};
