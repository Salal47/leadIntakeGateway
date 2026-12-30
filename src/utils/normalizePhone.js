const { parsePhoneNumberFromString } = require("libphonenumber-js");

const normalizePhone = (phone) => {
    const parsedPhone = parsePhoneNumberFromString(phone, "PK");

    if (!parsedPhone || !parsedPhone.isValid()) {
        throw new Error("Invalid phone number");
    }

    return parsedPhone.number;
};

module.exports = normalizePhone;