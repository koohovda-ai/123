const assert = require("assert");
const { validateShipper, formatFullAddress, formatCopyText } = require("../js/validate.js");

function validShipper(overrides) {
  return Object.assign(
    {
      name: "张三",
      phone: "13800138000",
      tel: "010-12345678",
      company: "示例商贸",
      province: "北京市",
      city: "北京市",
      district: "朝阳区",
      address: "建国路88号",
      postalCode: "100020",
      remark: "仓库A",
      isDefault: true,
    },
    overrides
  );
}

const ok = validateShipper(validShipper());
assert.strictEqual(ok.ok, true, "合法发货人应通过校验");
assert.strictEqual(ok.value.name, "张三");

const missingName = validateShipper(validShipper({ name: "  " }));
assert.strictEqual(missingName.ok, false);
assert.ok(missingName.errors.name);

const badPhone = validateShipper(validShipper({ phone: "12345" }));
assert.strictEqual(badPhone.ok, false);
assert.ok(badPhone.errors.phone);

const badTel = validateShipper(validShipper({ tel: "abc" }));
assert.strictEqual(badTel.ok, false);
assert.ok(badTel.errors.tel);

const shortAddress = validateShipper(validShipper({ address: "1号" }));
assert.strictEqual(shortAddress.ok, false);
assert.ok(shortAddress.errors.address);

const badPostal = validateShipper(validShipper({ postalCode: "123" }));
assert.strictEqual(badPostal.ok, false);
assert.ok(badPostal.errors.postalCode);

const shipper = validShipper();
assert.strictEqual(formatFullAddress(shipper), "北京市北京市朝阳区建国路88号");
assert.ok(formatCopyText(shipper).includes("发货人：张三"));
assert.ok(formatCopyText(shipper).includes("手机：13800138000"));

console.log("validate.test.js passed");
