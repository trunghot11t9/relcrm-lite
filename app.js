"use strict";

const KEY = "relcrm-lite:v1";
const $ = selector => document.querySelector(selector);
const {roles, statuses} = CRMStorage;
const views = {
  contacts: {title: "Liên hệ", add: "Thêm liên hệ", columns: ["Họ tên", "Vai trò", "Điện thoại", "Ghi chú"]},
  properties: {title: "Bất động sản", add: "Thêm bất động sản", columns: ["Tên bất động sản", "Khu vực", "Giá chào", "Đầu chủ"]},
  tasks: {title: "Lịch chăm sóc", add: "Thêm lịch", columns: ["Nội dung", "Liên hệ", "Ngày hẹn", "Trạng thái"]}
};
let data = {contacts: [], properties: [], tasks: []};
let view = "contacts";
let editingId = null;
let snapshot;
let readable = true;

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}
function notice(text, error = false) {
  $("#notice").textContent = text;
  $("#notice").className = error ? "error" : "";
}
function contactName(id) {
  return data.contacts.find(item => item.id === id)?.name || "—";
}
function localDate(iso) {
  return iso.split("-").reverse().join("/");
}
function cells(item) {
  if (view === "contacts") return [item.name, item.role, item.phone || "—", item.note || "—"];
  if (view === "properties") return [item.name, item.area || "—", item.price ? Number(item.price).toLocaleString("vi-VN") + " tỷ" : "Chưa rõ", contactName(item.owner)];
  return [item.name, contactName(item.contact), localDate(item.date), item.status];
}
function normalized(value) {
  return value.toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
}
function render() {
  const metrics = [[data.contacts.length, "Liên hệ"], [data.properties.length, "Bất động sản"], [data.tasks.filter(t => t.status === "Cần làm").length, "Lịch cần làm"]];
  $(".summary").replaceChildren(...metrics.map(([value, title]) => {
    const card = node("div", undefined, "metric");
    card.append(node("span", title), node("strong", value));
    return card;
  }));
  $("nav").replaceChildren(...Object.entries(views).map(([key, config]) => {
    const btn = node("button", config.title);
    if (key === view) btn.setAttribute("aria-current", "page");
    btn.onclick = () => { view = key; $("#search").value = ""; render(); };
    return btn;
  }));
  $("h1").textContent = views[view].title;
  $("#create").textContent = views[view].add;
  $("#create").disabled = !readable;
  renderRows();
}
function renderRows() {
  const query = normalized($("#search").value.trim());
  const items = data[view].filter(item => normalized(cells(item).join(" ")).includes(query));
  if (!items.length) {
    $("#records").replaceChildren(node("p", query ? "Không tìm thấy kết quả." : "Danh sách đang trống.", "empty"));
    return;
  }
  if (view === "tasks") items.sort((a,b) => statuses.indexOf(a.status) - statuses.indexOf(b.status) || a.date.localeCompare(b.date));
  const table = node("table");
  const heading = table.createTHead().insertRow();
  for (const title of [...views[view].columns, "Thao tác"]) heading.append(node("th", title));
  const body = table.createTBody();
  for (const item of items) {
    const row = body.insertRow();
    for (const value of cells(item)) row.insertCell().textContent = value;
    const edit = node("button", "Sửa", "edit");
    edit.setAttribute("aria-label", "Sửa " + item.name);
    edit.onclick = () => openEditor(item);
    row.insertCell().append(edit);
  }
  $("#records").replaceChildren(table);
}

function field(key, title, type, current, options, required = false) {
  const label = node("label", title + (required ? " *" : ""));
  const control = node(options ? "select" : type === "textarea" ? "textarea" : "input");
  if (options) {
    for (const option of options) {
      const [value, text] = Array.isArray(option) ? option : [option, option];
      control.add(new Option(text, value));
    }
  } else if (control.tagName === "INPUT") control.type = type;
  if (type === "number") { control.min = "0.000001"; control.step = "any"; }
  control.name = key;
  control.required = required;
  control.value = current ?? control.value;
  label.append(control);
  $("#fields").append(label);
}
function openEditor(item = {}) {
  if (view === "tasks" && !data.contacts.length) {
    notice("Hãy thêm một liên hệ trước khi tạo lịch chăm sóc.", true);
    return;
  }
  editingId = item.id || null;
  $("dialog h2").textContent = editingId ? "Sửa " + views[view].title.toLocaleLowerCase("vi") : views[view].add;
  $("#fields").replaceChildren();
  field("name", views[view].columns[0], "text", item.name, null, true);
  if (view === "contacts") {
    field("role", "Vai trò", "", item.role, roles);
    field("phone", "Điện thoại", "tel", item.phone);
    field("note", "Ghi chú", "textarea", item.note);
  } else if (view === "properties") {
    field("area", "Khu vực", "text", item.area);
    field("price", "Giá chào (tỷ đồng)", "number", item.price);
    const owners = data.contacts.filter(c => c.role !== "Đầu khách").map(c => [c.id, c.name]);
    field("owner", "Đầu chủ", "", item.owner, [["", "Chưa liên kết"], ...owners]);
  } else {
    field("contact", "Liên hệ", "", item.contact, data.contacts.map(c => [c.id, c.name]), true);
    field("date", "Ngày hẹn", "date", item.date, null, true);
    field("status", "Trạng thái", "", item.status, statuses);
  }
  $("dialog").showModal();
}
$("#editor").onsubmit = event => {
  event.preventDefault();
  const form = event.currentTarget;
  const values = Object.fromEntries([...new FormData(form)].map(([key, val]) => [key, val.trim()]));
  const name = form.elements.namedItem("name");
  if (!values.name) {
    name.setCustomValidity("Vui lòng nhập nội dung.");
    name.reportValidity();
    name.oninput = () => name.setCustomValidity("");
    return;
  }
  if (view === "contacts" && values.role === "Đầu khách" && data.properties.some(p => p.owner === editingId)) {
    const role = form.elements.namedItem("role");
    role.setCustomValidity("Liên hệ đang đứng tên bất động sản. Hãy chọn Đầu chủ hoặc Cả hai.");
    role.reportValidity();
    role.onchange = () => role.setCustomValidity("");
    return;
  }
  const item = { ...values, id: editingId || crypto.randomUUID() };
  const items = editingId ? data[view].map(old => old.id === editingId ? item : old) : [...data[view], item];
  const next = { ...data, [view]: items };
  try {
    snapshot = CRMStorage.persist(localStorage, KEY, snapshot, next);
  } catch (error) {
    $("dialog").close();
    notice("Chưa lưu được thay đổi. " + error.message, true);
    return;
  }
  data = next;
  $("dialog").close();
  render();
  notice("Đã lưu trên trình duyệt này.");
};
$("#cancel").onclick = () => $("dialog").close();
$("#search").oninput = renderRows;
$("#create").onclick = () => openEditor();
try {
  snapshot = localStorage.getItem(KEY);
  if (snapshot !== null) {
    data = CRMStorage.validate(JSON.parse(snapshot));
  }
} catch {
  readable = false;
  notice("Không đọc được bộ nhớ cục bộ. Chức năng lưu đang tạm khóa để bảo vệ dữ liệu.", true);
}
render();

$("#backup").disabled = !readable;
$("#restore").disabled = !readable;
$("#backup").onclick = () => {
  const blob = new Blob([CRMStorage.backup(data)], {type: "application/json"});
  const url = URL.createObjectURL(blob);
  const link = node("a");
  link.href = url;
  link.download = "relcrm-backup-" + new Date().toISOString().slice(0, 10) + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};
$("#restore").onclick = () => $("#backupFile").click();
$("#backupFile").onchange = async event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  try {
    const next = CRMStorage.restore(await file.text());
    const counts = next.contacts.length + " liên hệ, " + next.properties.length + " bất động sản, " + next.tasks.length + " lịch";
    if (!confirm("Thay toàn bộ dữ liệu trên trình duyệt bằng " + counts + " từ bản sao lưu?")) return;
    snapshot = CRMStorage.persist(localStorage, KEY, snapshot, next);
    data = next;
    render();
    notice("Đã khôi phục " + counts + ".");
  } catch (error) {
    notice("Chưa khôi phục dữ liệu. " + error.message, true);
  }
};
