const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { createRequire } = require("node:module");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const localRequire = createRequire(path.join(process.cwd(), "package.json"));
const mongoose = localRequire("mongoose");
const app = localRequire("./app");
let server, base;
const databaseName = "security_test_" + randomUUID().replaceAll("-", "");
before(async () => {
  assert.ok(
    process.env.TEST_DATABASE_URL,
    "Set TEST_DATABASE_URL to a disposable MongoDB server",
  );
  await mongoose.connect(process.env.TEST_DATABASE_URL, {
    dbName: databaseName,
  });
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (mongoose.connection.readyState === 1)
    await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});
function client() {
  const cookies = new Map();
  return async (method, url, values) => {
    const headers = {
      cookie: [...cookies].map(([k, v]) => k + "=" + v).join("; "),
    };
    if (values) headers["content-type"] = "application/x-www-form-urlencoded";
    const response = await fetch(base + url, {
      method,
      headers,
      redirect: "manual",
      signal: AbortSignal.timeout(5000),
      body: values ? new URLSearchParams(values) : undefined,
    });
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(";")[0];
      const split = pair.indexOf("=");
      cookies.set(pair.slice(0, split), pair.slice(split + 1));
    }
    return {
      status: response.status,
      location: response.headers.get("location"),
      text: await response.text(),
    };
  };
}
test("patched database stack is installed", () => {
  assert.match(mongoose.version, /^9\./);
  const { version } = createRequire(localRequire.resolve("mongoose"))(
    "mongodb/package.json",
  );
  const [major, minor] = version.split(".").map(Number);
  assert.ok(major > 7 || (major === 7 && minor >= 8), version);
});

test("blog create, read, update, delete and invalid-id handling", async () => {
  const request = client();
  const Blog = mongoose.model("Blog");
  assert.equal(
    (
      await request("POST", "/blogs", {
        "blog[title]": "Migration blog",
        "blog[body]": "<p>Safe text</p><script>alert(1)</script>",
      })
    ).status,
    302,
  );
  const blog = await Blog.findOne({ title: "Migration blog" });
  assert.ok(blog);
  assert.doesNotMatch(blog.body, /<script>/i);
  for (const route of ["/blogs", `/blogs/${blog.id}`, `/blogs/${blog.id}/edit`])
    assert.equal((await request("GET", route)).status, 200);
  assert.equal(
    (
      await request("PUT", `/blogs/${blog.id}`, {
        "blog[title]": "Updated blog",
        "blog[body]": "Updated body",
      })
    ).status,
    302,
  );
  assert.equal((await Blog.findById(blog.id)).title, "Updated blog");
  assert.equal(
    (await request("GET", "/blogs/not-an-object-id")).location,
    "/blogs",
  );
  assert.equal((await request("DELETE", `/blogs/${blog.id}`)).status, 302);
  assert.equal(await Blog.findById(blog.id), null);
});
