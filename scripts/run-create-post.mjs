import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, "..");
const baseUrl = "http://localhost:3000";

const credentials = {
  email: "alice@example.com",
  password: "password123",
};

async function getCsrfToken() {
  const res = await fetch(`${baseUrl}/api/auth/csrf`);
  const data = await res.json();
  return data.csrfToken;
}

function buildCookieHeader(setCookies) {
  return setCookies.map((cookie) => cookie.split(";")[0]).join("; ");
}

async function login() {
  const csrfToken = await getCsrfToken();
  const params = new URLSearchParams();
  params.set("csrfToken", csrfToken);
  params.set("email", credentials.email);
  params.set("password", credentials.password);
  params.set("callbackUrl", `${baseUrl}/feed`);

  const res = await fetch(`${baseUrl}/api/auth/callback/credentials?json=true`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    redirect: "manual",
    body: params.toString(),
  });

  if (![200, 302].includes(res.status)) {
    throw new Error(`Login failed: ${res.status}`);
  }

  const rawHeader = res.headers.raw?.() ?? {};
  const cookies = rawHeader["set-cookie"] || [];
  if (cookies.length === 0) {
    const single = res.headers.get("set-cookie");
    if (!single) {
      throw new Error("No auth cookies returned");
    }
    cookies.push(single);
  }

  return buildCookieHeader(cookies);
}

async function ensureTestImage() {
  const tmpDir = path.join(projectRoot, "tmp");
  const filePath = path.join(tmpDir, "test-upload.png");
  if (!fs.existsSync(tmpDir)) {
    fs.mkdirSync(tmpDir, { recursive: true });
  }
  if (!fs.existsSync(filePath)) {
    const base64 =
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mO0WQ8AAnEB8z5vjL0AAAAASUVORK5CYII=";
    fs.writeFileSync(filePath, Buffer.from(base64, "base64"));
  }
  return filePath;
}

async function uploadImage(cookieHeader) {
  const filePath = await ensureTestImage();
  const buffer = await fs.promises.readFile(filePath);
  const formData = new FormData();
  const blob = new Blob([buffer], { type: "image/png" });
  formData.append("file", blob, "test-upload.png");

  const res = await fetch(`${baseUrl}/api/upload`, {
    method: "POST",
    headers: { Cookie: cookieHeader },
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Upload failed: ${res.status}`);
  }

  return await res.json();
}

async function createPost(cookieHeader, imageUrl) {
  const payload = {
    caption: `Automated test post at ${new Date().toISOString()}`,
    imageUrls: [imageUrl],
    location: { text: "Automation Bay" },
    category: "city",
    hashtags: ["automation", "e2e"],
    isDraft: false,
    isPrivate: false,
  };

  const res = await fetch(`${baseUrl}/api/posts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookieHeader,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`Create post failed: ${res.status}`);
  }

  return await res.json();
}

(async () => {
  try {
    console.log("Logging in...");
    const cookieHeader = await login();
    console.log("Uploading image...");
    const upload = await uploadImage(cookieHeader);
    console.log("Creating post...");
    const post = await createPost(cookieHeader, upload.url);
    console.log("Created post", post.id || post);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();
