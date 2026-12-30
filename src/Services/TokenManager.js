const dotenv = require("dotenv");
dotenv.config();

const TOKEN_URL = "https://accounts.zoho.com/oauth/v2/token";
const CLIENT_ID = process.env.ZOHO_CLIENT_ID;
const CLIENT_SECRET = process.env.ZOHO_CLIENT_SECRET;
const REFRESH_TOKEN = process.env.ZOHO_REFRESH_TOKEN;

console.log("CLIENT ID : ",CLIENT_ID);
console.log("CLIENT_SECRET ",CLIENT_SECRET);
console.log("REFRESH_TOKEN" , REFRESH_TOKEN);

let token = null;
let expiresAt = 0;
let Refreshing = null;

async function getToken() {
  if (token && Date.now() < expiresAt) return token;
  if(!Refreshing){
    Refreshing = refreshToken().finally(()=>{
        Refreshing = null;
    });
  }
  return Refreshing;
}

async function refreshToken(){

    if(!Refreshing){

        const res = await fetch(TOKEN_URL, {
            method: "POST",
            body: new URLSearchParams({
            grant_type: "refresh_token",
            client_id: CLIENT_ID,
            client_secret: CLIENT_SECRET,
            refresh_token: REFRESH_TOKEN,
            }),
        });
        const data = await res.json();

        if (!data.access_token) {
            throw new Error("Refresh failed: " + JSON.stringify(data));
        }
        token = data.access_token;
        expiresAt = Date.now() + ((data.expires_in || 3600) - 60) * 1000;
        return token;

    }


}
function dropToken(){
    token = null;
    expiresAt= 0;
}

module.exports = {getToken, dropToken};