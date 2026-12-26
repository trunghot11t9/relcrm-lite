"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { validate, backup, restore, persist } = require("./storage.js");
function example() {
  return {
    contacts: [{id:"c1", name:"Liên hệ mẫu", role:"Cả hai", phone:"", note:""}],
    properties: [{id:"p1", name:"Nhà mẫu", owner:"c1", area:"", price:"3.5"}],
    tasks: [{id:"t1", name:"Gọi lại", contact:"c1", date:"2028-02-29", status:"Cần làm"}]
  };
}
test("Sao lưu và khôi phục giữ nguyên hồ sơ cùng liên kết", () => {
  assert.deepEqual(restore(backup(example())), example());
});
for (const [name, change] of [
  ["mã liên hệ trùng", d => d.contacts.push({...d.contacts[0]})],
  ["chủ không tồn tại", d => d.properties[0].owner = "missing"],
  ["người chỉ mua đứng tên chủ", d => d.contacts[0].role = "Đầu khách"],
  ["giá âm", d => d.properties[0].price = "-1"],
  ["lịch mồ côi", d => d.tasks[0].contact = "missing"],
  ["ngày không tồn tại", d => d.tasks[0].date = "2027-02-29"],
  ["trạng thái ngoài danh mục", d => d.tasks[0].status = "khác"]
]) {
  test("Từ chối " + name, () => { const data = example(); change(data); assert.throws(() => validate(data)); });
}
test("Từ chối phiên bản tệp lạ", () => assert.throws(() => restore('{"format":"relcrm-lite","version":2}')));
test("Dữ liệu rỗng hợp lệ", () => assert.doesNotThrow(() => validate({contacts:[],properties:[],tasks:[]})));
test("Ghi đủ ba danh sách và không ghi đè bản mới của tab khác", () => {
  let content = null;
  const storage = {getItem: () => content, setItem: (_, text) => {content = text;}};
  const initial = persist(storage, "test", null, example());
  const next = example();
  next.tasks[0].status = "Hoàn tất";
  const updated = persist(storage, "test", initial, next);
  assert.deepEqual(JSON.parse(updated), next);
  assert.throws(() => persist(storage, "test", initial, example()));
  assert.equal(content, updated);
});
