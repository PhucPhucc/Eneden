import { buildCollection } from "@firecms/core";

import { getPartnerAccess } from "@/cms/partner-access";

const healthStatusValues = {
  healthy: "Khỏe mạnh",
  monitoring: "Đang theo dõi",
  needs_rescue: "Cần cứu hộ",
  rescued: "Đã cứu hộ thành công",
};

const sightingStatusValues = {
  confirmed: "Đã xác nhận",
  not_found: "Không tìm thấy",
  injured: "Bị thương",
};

const sightingsCollection = buildCollection({
  id: "sightings",
  path: "sightings",
  name: "Sightings",
  singularName: "Sighting",
  description:
    "Ghi nhận camera bẫy thủ công — nhân viên vườn upload ảnh + xác nhận định kỳ (không phải camera IoT real-time).",
  properties: {
    dateObserved: {
      dataType: "date",
      name: "Ngày ghi nhận",
      validation: { required: true },
    },
    zoneId: { dataType: "string", name: "Zone ID" },
    photoUrl: {
      dataType: "string",
      name: "Ảnh camera bẫy",
      storage: {
        storagePath: "eneden/parks/sightings",
        acceptedFiles: ["image/*"],
      },
      validation: { required: true },
    },
    confirmedBy: {
      dataType: "string",
      name: "Người xác nhận",
      validation: { required: true },
    },
    status: {
      dataType: "string",
      name: "Trạng thái",
      enumValues: sightingStatusValues,
      validation: { required: true },
    },
    noteVi: { dataType: "string", name: "Ghi chú (VI)", multiline: true },
    noteEn: { dataType: "string", name: "Ghi chú (EN)", multiline: true },
  },
});

export const parkAnimalRecordsCollection = buildCollection({
  id: "parkAnimalRecords",
  path: "parkAnimalRecords",
  name: "Park Animal Records",
  singularName: "Park Animal Record",
  group: "Partnerships",
  description:
    "Hồ sơ quản lý vận hành 1 loài tại 1 vườn cụ thể — số lượng, sức khỏe, sinh trưởng, đe dọa cục bộ, thức ăn, nơi ở. Cập nhật định kỳ bởi đối tác. Document ID: {parkSlug}_{animalSlug}.",
  customId: true,
  subcollections: [sightingsCollection],
  permissions: ({ entity }) => {
    const { isAdmin, partnerParkSlug } = getPartnerAccess();
    if (isAdmin) return { read: true, create: true, edit: true, delete: true };

    const recordParkSlug = entity?.values?.parkSlug as string | undefined;
    const canEdit = !!partnerParkSlug && recordParkSlug === partnerParkSlug;
    // Cho phép đối tác tạo record mới (ràng buộc thật nằm ở firestore.rules
    // dựa trên request.resource.data.parkSlug).
    return {
      read: true,
      create: !!partnerParkSlug,
      edit: canEdit,
      delete: false,
    };
  },
  properties: {
    parkSlug: {
      dataType: "string",
      name: "Park slug",
      validation: { required: true },
    },
    animalSlug: {
      dataType: "string",
      name: "Animal slug",
      validation: { required: true },
    },
    zoneId: { dataType: "string", name: "Zone ID" },
    populationCount: {
      dataType: "number",
      name: "Số lượng cá thể",
      validation: { required: true, min: 0 },
    },
    populationHistory: {
      dataType: "array",
      name: "Lịch sử kiểm kê",
      of: {
        dataType: "map",
        properties: {
          date: { dataType: "date", name: "Ngày kiểm kê" },
          count: { dataType: "number", name: "Số lượng" },
        },
      },
    },
    growthBreakdown: {
      dataType: "map",
      name: "Cơ cấu sinh trưởng",
      properties: {
        adult: { dataType: "number", name: "Trưởng thành" },
        juvenile: { dataType: "number", name: "Chưa trưởng thành" },
        newborn: { dataType: "number", name: "Mới sinh" },
      },
    },
    healthStatus: {
      dataType: "string",
      name: "Tình trạng sức khỏe",
      enumValues: healthStatusValues,
      validation: { required: true },
    },
    healthNotesVi: {
      dataType: "string",
      name: "Ghi chú sức khỏe (VI)",
      multiline: true,
    },
    healthNotesEn: {
      dataType: "string",
      name: "Ghi chú sức khỏe (EN)",
      multiline: true,
    },
    localThreats: {
      dataType: "array",
      name: "Đe dọa cục bộ tại vườn này",
      of: { dataType: "string" },
    },
    feedingProgram: {
      dataType: "map",
      name: "Chế độ dinh dưỡng (chỉ áp dụng rescue_center/sanctuary)",
      properties: {
        dietVi: { dataType: "string", name: "Thức ăn (VI)" },
        dietEn: { dataType: "string", name: "Thức ăn (EN)" },
        scheduleVi: { dataType: "string", name: "Lịch cho ăn (VI)" },
        scheduleEn: { dataType: "string", name: "Lịch cho ăn (EN)" },
        foodSourceVi: { dataType: "string", name: "Nguồn cung (VI)" },
        foodSourceEn: { dataType: "string", name: "Nguồn cung (EN)" },
      },
    },
    habitatNotesVi: { dataType: "string", name: "Nơi ở (VI)", markdown: true },
    habitatNotesEn: { dataType: "string", name: "Nơi ở (EN)", markdown: true },
    lastUpdatedBy: {
      dataType: "string",
      name: "Người cập nhật",
      validation: { required: true },
    },
    lastUpdatedAt: {
      dataType: "date",
      name: "Cập nhật lần cuối",
      autoValue: "on_update",
    },
    markerLat: {
      dataType: "number",
      name: "Marker Latitude (GPS)",
      description:
        "Toạ độ GPS nhập tay cho marker trên bản đồ tương tác — vị trí quan sát phổ biến của loài tại vườn",
    },
    markerLng: {
      dataType: "number",
      name: "Marker Longitude (GPS)",
      description:
        "Toạ độ GPS nhập tay cho marker trên bản đồ tương tác — vị trí quan sát phổ biến của loài tại vườn",
    },
  },
});
