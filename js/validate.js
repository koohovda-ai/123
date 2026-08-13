/**
 * 发货人信息校验
 * 可在浏览器与 Node 测试中共用。
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ShipperValidate = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var PHONE_RE = /^1[3-9]\d{9}$/;
  var TEL_RE = /^(0\d{2,3}-?)?\d{7,8}$/;
  var POSTAL_RE = /^\d{6}$/;

  function trim(value) {
    return String(value == null ? "" : value).trim();
  }

  function validateShipper(input) {
    var errors = {};
    var name = trim(input.name);
    var phone = trim(input.phone);
    var tel = trim(input.tel);
    var company = trim(input.company);
    var province = trim(input.province);
    var city = trim(input.city);
    var district = trim(input.district);
    var address = trim(input.address);
    var postalCode = trim(input.postalCode);
    var remark = trim(input.remark);

    if (!name) {
      errors.name = "请填写发货人姓名";
    } else if (name.length > 40) {
      errors.name = "姓名不能超过 40 个字符";
    }

    if (!phone) {
      errors.phone = "请填写手机号码";
    } else if (!PHONE_RE.test(phone)) {
      errors.phone = "请输入有效的 11 位手机号";
    }

    if (tel && !TEL_RE.test(tel)) {
      errors.tel = "固定电话格式不正确，例如 010-12345678";
    }

    if (company.length > 80) {
      errors.company = "公司名称不能超过 80 个字符";
    }

    if (!province) {
      errors.province = "请选择省份";
    }
    if (!city) {
      errors.city = "请选择城市";
    }

    if (!address) {
      errors.address = "请填写详细地址";
    } else if (address.length < 4) {
      errors.address = "详细地址至少 4 个字符";
    } else if (address.length > 120) {
      errors.address = "详细地址不能超过 120 个字符";
    }

    if (postalCode && !POSTAL_RE.test(postalCode)) {
      errors.postalCode = "邮编须为 6 位数字";
    }

    if (remark.length > 200) {
      errors.remark = "备注不能超过 200 个字符";
    }

    return {
      ok: Object.keys(errors).length === 0,
      errors: errors,
      value: {
        name: name,
        phone: phone,
        tel: tel,
        company: company,
        province: province,
        city: city,
        district: district,
        address: address,
        postalCode: postalCode,
        remark: remark,
        isDefault: Boolean(input.isDefault),
      },
    };
  }

  function formatFullAddress(shipper) {
    return [shipper.province, shipper.city, shipper.district, shipper.address]
      .filter(Boolean)
      .join("");
  }

  function formatCopyText(shipper) {
    var lines = [
      "发货人：" + shipper.name,
      "手机：" + shipper.phone,
    ];
    if (shipper.tel) lines.push("固话：" + shipper.tel);
    if (shipper.company) lines.push("公司：" + shipper.company);
    lines.push("地址：" + formatFullAddress(shipper));
    if (shipper.postalCode) lines.push("邮编：" + shipper.postalCode);
    if (shipper.remark) lines.push("备注：" + shipper.remark);
    return lines.join("\n");
  }

  return {
    PHONE_RE: PHONE_RE,
    validateShipper: validateShipper,
    formatFullAddress: formatFullAddress,
    formatCopyText: formatCopyText,
  };
});
