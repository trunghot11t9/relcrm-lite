"use strict";

// Shared by the browser and Node's built-in test runner.
const CRMStorage = (() => {
  const roles = ["Đầu khách", "Đầu chủ", "Cả hai"];
  const statuses = ["Cần làm", "Hoàn tất"];
  const collections = ["contacts", "properties", "tasks"];
  const fail = message => { throw new Error(message); };
  const string = value => typeof value === "string";
  function validDate(s) {
    if (!string(s) || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    const date = new Date(s + "T00:00:00.000Z");
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === s;
  }
  function validate(data) {
    for (const key of collections) {
      if (!Array.isArray(data?.[key])) fail("Thiếu danh sách " + key + ".");
      const ids = new Set();
      for (const row of data[key]) {
        if (!string(row?.id) || !row.id.trim() || ids.has(row.id)) fail("Mã hồ sơ thiếu hoặc trùng.");
        if (!string(row.name) || !row.name.trim()) fail("Hồ sơ thiếu tên.");
        ids.add(row.id);
      }
    }
    const contacts = new Map(data.contacts.map(row => [row.id, row]));
    for (const c of data.contacts) {
      if (!roles.includes(c.role) || !string(c.phone) || !string(c.note)) fail("Liên hệ sai định dạng.");
    }
    for (const p of data.properties) {
      if (!string(p.area) || !string(p.price) || !string(p.owner)) fail("Bất động sản sai định dạng.");
      if (p.price !== "" && (!Number.isFinite(Number(p.price)) || Number(p.price) <= 0)) fail("Giá chào phải lớn hơn 0.");
      if (p.owner && !["Đầu chủ", "Cả hai"].includes(contacts.get(p.owner)?.role)) fail("Bất động sản chưa có chủ hợp lệ.");
    }
    for (const t of data.tasks) {
      if (!contacts.has(t.contact) || !validDate(t.date) || !statuses.includes(t.status)) fail("Lịch hẹn sai liên hệ, ngày hoặc trạng thái.");
    }
    return data;
  }
  function backup(data) {
    return JSON.stringify({format: "relcrm-lite", version: 1, data: validate(data)}, null, 2);
  }
  function restore(text) {
    const archive = JSON.parse(text);
    if (archive?.format !== "relcrm-lite" || archive.version !== 1) fail("Tệp không phải bản sao lưu RELCRM Lite v1.");
    return validate(archive.data);
  }
  function persist(storage, key, expected, data) {
    if (storage.getItem(key) !== expected) fail("Dữ liệu đã đổi ở tab khác. Vui lòng tải lại trang.");
    const serialized = JSON.stringify(validate(data));
    storage.setItem(key, serialized);
    return serialized;
  }
  return {roles, statuses, validate, backup, restore, persist};
})();
if (typeof module !== "undefined") module.exports = CRMStorage;
