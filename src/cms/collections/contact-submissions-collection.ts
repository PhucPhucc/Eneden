import { buildCollection } from "@firecms/core";

import { getPartnerAccess } from "@/cms/partner-access";

const topicValues = {
  feedback: "Góp ý cho ENEDEN",
  partnership: "Hợp tác bảo tồn",
  education: "Giáo dục và trường học",
  media: "Truyền thông",
  other: "Nội dung khác",
};

const statusValues = {
  new: "Mới",
  in_progress: "Đang xử lý",
  resolved: "Đã phản hồi",
};

export const contactSubmissionsCollection = buildCollection({
  id: "contactSubmissions",
  path: "contactSubmissions",
  name: "Contact submissions",
  singularName: "Contact submission",
  group: "Community",
  description:
    "Lời nhắn được gửi từ form Liên hệ trên trang About Us. Chỉ admin có quyền xem và xử lý.",
  permissions: () => {
    const { isAdmin } = getPartnerAccess();
    return {
      read: isAdmin,
      create: false,
      edit: isAdmin,
      delete: isAdmin,
    };
  },
  properties: {
    name: {
      dataType: "string",
      name: "Họ và tên",
      readOnly: true,
      validation: { required: true },
    },
    email: {
      dataType: "string",
      name: "Email",
      readOnly: true,
      validation: { required: true },
    },
    phone: { dataType: "string", name: "Số điện thoại", readOnly: true },
    organization: { dataType: "string", name: "Tổ chức", readOnly: true },
    topic: {
      dataType: "string",
      name: "Chủ đề",
      enumValues: topicValues,
      readOnly: true,
      validation: { required: true },
    },
    message: {
      dataType: "string",
      name: "Nội dung chi tiết",
      multiline: true,
      readOnly: true,
      validation: { required: true },
    },
    status: {
      dataType: "string",
      name: "Trạng thái xử lý",
      enumValues: statusValues,
      validation: { required: true },
    },
    source: { dataType: "string", name: "Nguồn", readOnly: true },
    createdAt: {
      dataType: "date",
      name: "Thời gian gửi",
      readOnly: true,
    },
    schemaVersion: {
      dataType: "number",
      name: "Schema version",
      readOnly: true,
    },
  },
});
