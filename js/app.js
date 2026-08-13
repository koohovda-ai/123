(function () {
  var $ = function (id) {
    return document.getElementById(id);
  };

  var editingId = null;

  function toast(message) {
    var el = $("toast");
    el.textContent = message;
    el.classList.add("show");
    setTimeout(function () {
      el.classList.remove("show");
    }, 1800);
  }

  function fillSelect(select, options, selected) {
    select.innerHTML = '<option value="">请选择</option>';
    options.forEach(function (name) {
      var option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      if (name === selected) option.selected = true;
      select.appendChild(option);
    });
  }

  function syncRegions(keepCity, keepDistrict) {
    var province = $("province").value;
    var cities = province && window.CHINA_REGIONS[province] ? Object.keys(window.CHINA_REGIONS[province]) : [];
    fillSelect($("city"), cities, keepCity || "");
    var city = $("city").value;
    var districts =
      province && city && window.CHINA_REGIONS[province] && window.CHINA_REGIONS[province][city]
        ? window.CHINA_REGIONS[province][city]
        : [];
    fillSelect($("district"), districts, keepDistrict || "");
  }

  function formValues() {
    return {
      id: editingId,
      name: $("name").value,
      phone: $("phone").value,
      tel: $("tel").value,
      company: $("company").value,
      province: $("province").value,
      city: $("city").value,
      district: $("district").value,
      address: $("address").value,
      postalCode: $("postalCode").value,
      remark: $("remark").value,
      isDefault: $("isDefault").checked,
    };
  }

  function showErrors(errors) {
    document.querySelectorAll("[data-error-for]").forEach(function (el) {
      var field = el.getAttribute("data-error-for");
      el.textContent = errors[field] || "";
      el.parentElement.classList.toggle("field-error", Boolean(errors[field]));
    });
  }

  function resetForm() {
    editingId = null;
    $("formTitle").textContent = "新增发货人";
    $("shipperForm").reset();
    fillSelect($("province"), Object.keys(window.CHINA_REGIONS), "");
    syncRegions();
    showErrors({});
    $("deleteBtn").hidden = true;
    renderList();
  }

  function loadIntoForm(shipper) {
    editingId = shipper.id;
    $("formTitle").textContent = "编辑发货人";
    $("name").value = shipper.name || "";
    $("phone").value = shipper.phone || "";
    $("tel").value = shipper.tel || "";
    $("company").value = shipper.company || "";
    fillSelect($("province"), Object.keys(window.CHINA_REGIONS), shipper.province || "");
    syncRegions(shipper.city, shipper.district);
    $("address").value = shipper.address || "";
    $("postalCode").value = shipper.postalCode || "";
    $("remark").value = shipper.remark || "";
    $("isDefault").checked = Boolean(shipper.isDefault);
    $("deleteBtn").hidden = false;
    showErrors({});
    renderList();
  }

  function matchesQuery(shipper, query) {
    if (!query) return true;
    var blob = [
      shipper.name,
      shipper.phone,
      shipper.company,
      shipper.province,
      shipper.city,
      shipper.district,
      shipper.address,
    ]
      .join(" ")
      .toLowerCase();
    return blob.indexOf(query.toLowerCase()) !== -1;
  }

  function renderList() {
    var query = $("search").value.trim();
    var shippers = ShipperStorage.list().filter(function (item) {
      return matchesQuery(item, query);
    });
    var defaultCount = ShipperStorage.list().filter(function (item) {
      return item.isDefault;
    }).length;

    $("totalCount").textContent = String(ShipperStorage.list().length);
    $("defaultCount").textContent = String(defaultCount);

    var list = $("shipperList");
    list.innerHTML = "";

    if (!shippers.length) {
      $("emptyState").hidden = false;
      $("emptyState").querySelector("p").textContent = query
        ? "没有匹配的发货人，试试其他关键词。"
        : "还没有发货人。如果想指定发货人，请在右侧填写并保存。";
      return;
    }

    $("emptyState").hidden = true;
    shippers.forEach(function (shipper) {
      var card = document.createElement("article");
      card.className = "card" + (shipper.id === editingId ? " active" : "");
      card.innerHTML =
        '<div class="card-top">' +
        "<strong>" +
        escapeHtml(shipper.name) +
        "</strong>" +
        (shipper.isDefault ? '<span class="badge">默认发货人</span>' : "") +
        "</div>" +
        '<p class="meta">' +
        escapeHtml(shipper.phone) +
        (shipper.company ? " · " + escapeHtml(shipper.company) : "") +
        "</p>" +
        '<p class="meta">' +
        escapeHtml(ShipperValidate.formatFullAddress(shipper)) +
        "</p>";
      card.addEventListener("click", function () {
        loadIntoForm(shipper);
      });
      list.appendChild(card);
    });
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function saveShipper(event) {
    event.preventDefault();
    var result = ShipperValidate.validateShipper(formValues());
    showErrors(result.errors);
    if (!result.ok) {
      toast("请先修正标红的字段");
      return;
    }
    var saved = ShipperStorage.upsert(Object.assign({ id: editingId }, result.value));
    toast(editingId ? "发货人信息已更新" : "已新增发货人");
    loadIntoForm(saved);
  }

  function copyCurrent() {
    if (!editingId) {
      toast("请先选择或保存一位发货人");
      return;
    }
    var shipper = ShipperStorage.get(editingId);
    var text = ShipperValidate.formatCopyText(shipper);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast("发货人信息已复制");
      });
      return;
    }
    toast("当前浏览器不支持一键复制");
  }

  $("province").addEventListener("change", function () {
    syncRegions();
  });
  $("city").addEventListener("change", function () {
    syncRegions($("city").value);
  });
  $("search").addEventListener("input", renderList);
  $("shipperForm").addEventListener("submit", saveShipper);
  $("resetBtn").addEventListener("click", resetForm);
  $("newBtn").addEventListener("click", resetForm);
  $("copyBtn").addEventListener("click", copyCurrent);
  $("defaultBtn").addEventListener("click", function () {
    if (!editingId) {
      toast("请先选择一位发货人");
      return;
    }
    ShipperStorage.setDefault(editingId);
    loadIntoForm(ShipperStorage.get(editingId));
    toast("已设为默认发货人");
  });
  $("deleteBtn").addEventListener("click", function () {
    if (!editingId) return;
    if (!confirm("确定删除该发货人吗？")) return;
    ShipperStorage.remove(editingId);
    toast("已删除发货人");
    resetForm();
  });

  fillSelect($("province"), Object.keys(window.CHINA_REGIONS), "");
  syncRegions();
  renderList();
})();
