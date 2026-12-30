const dotenv = require("dotenv");
dotenv.config();

const { getToken, dropToken } = require("./TokenManager");
const { parsePhoneNumberWithError } = require("libphonenumber-js");


async function isleadExist(email, phoneNo) {

    let token = await getToken();

    const searchLead = async (type, value) => {
        
        const url = new URL(
            "https://www.zohoapis.com/crm/v8/Leads/search"
        );

        url.searchParams.set(type, value);

        let response = await fetch(url, {
            method: "GET",
            headers: {
                Authorization: `Zoho-oauthtoken ${token}`
            },
            signal: AbortSignal.timeout(30000)
        });

        // Token expired or invalid
        if (response.status === 401) {
            dropToken();
            token = await getToken();

            response = await fetch(url, {
                method: "GET",
                headers: {
                    Authorization: `Zoho-oauthtoken ${token}`
                },
                signal: AbortSignal.timeout(30000)
            });
        }

        if (response.status === 204) {
            return [];
        }

        const result = await response.json();

        if (!response.ok) {
            throw new Error(JSON.stringify(result));
        }

        return result.data || [];
    };

    let emailMatches = [];

    if (email) {
        emailMatches = await searchLead("email", email);
    }

    let phoneMatches = [];
    phoneNo = parsePhoneNumberWithError(phoneNo ,process.env.COUNTRY);
    if (phoneNo) {
        phoneMatches = await searchLead("phone", phoneNo);
    }

    return {
        exists: emailMatches.length > 0 || phoneMatches.length > 0,
        emailMatches,
        phoneMatches
    };
}


const upsertLead = async (lead) => {
    try {
        // 1. Normalize phone if available
        if (lead.Phone) {
            const parsedPhone = parsePhoneNumberWithError(
                lead.Phone,
                process.env.COUNTRY
            );

            if (!parsedPhone.isValid()) {
                throw new Error("Invalid phone number");
            }

            lead.Phone = parsedPhone.number;
        }

        // 2. Select duplicate-check field
        const duplicateCheckFields = lead.Email
            ? ["Email"]
            : ["Phone"];

        // 3. Zoho Upsert API
        const send = (token) =>
            fetch("https://www.zohoapis.com/crm/v8/Leads/upsert", {
                method: "POST",
                headers: {
                    Authorization: `Zoho-oauthtoken ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    data: [lead],
                    duplicate_check_fields: duplicateCheckFields
                }),
                signal: AbortSignal.timeout(30000),
            });

        // 4. Get access token
        let token = await getToken();
        let res = await send(token);

        // 5. Retry once on 401
        if (res.status === 401) {
            token = await getToken();
            res = await send(token);
        }

        // 6. Parse response
        const result = await res.json();

        if (!res.ok) {
            return {
                success: false,
                status: res.status,
                result
            };
        }
        const record = result.data?.[0];

        if (record?.status !== "success") {
            
            return {
                success: false,
                result
            };
        }

        return {
            success: true,
            action: record.details?.id ? record.action : null,
            recordId: record.details?.id,
            result
        };

    } catch (error) {
        console.error("Upsert Error:", error.message);
        throw error;
    }
};

module.exports = {upsertLead , isleadExist};