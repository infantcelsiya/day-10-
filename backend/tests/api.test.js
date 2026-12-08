import { beforeEach, describe, expect, jest, test } from "@jest/globals";

process.env.JWT_SECRET = "test-only-secret-that-is-long-enough-for-jwt-signing";

const users = new Map();
let nextUserId = 1;

class TestUser {
  constructor(data) {
    Object.assign(this, data);
    this._id = this.id;
  }

  toJSON() {
    const { password, ...user } = this;
    return user;
  }
}

const User = {
  create: jest.fn(async ({ name, email, password }) => {
    const normalizedEmail = email.toLowerCase();
    if (users.has(normalizedEmail)) {
      const error = new Error("Duplicate email");
      error.code = 11000;
      throw error;
    }

    const id = String(nextUserId++).padStart(24, "0");
    const user = new TestUser({
      id,
      name,
      email: normalizedEmail,
      password,
      role: "member",
      isActive: true
    });
    users.set(normalizedEmail, user);
    return user;
  }),
  findOne: jest.fn(({ email }) => ({
    select: jest.fn(async () => users.get(email.toLowerCase()) || null)
  })),
  findById: jest.fn(async (id) => [...users.values()].find((user) => user.id === id) || null)
};

function createTaskQuery(result) {
  const query = {
    populate: jest.fn(() => query),
    sort: jest.fn(() => query),
    limit: jest.fn(() => query),
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject)
  };
  return query;
}

const Task = {
  aggregate: jest.fn(async () => []),
  find: jest.fn(() => createTaskQuery([]))
};

await jest.unstable_mockModule("../src/models/User.js", () => ({ default: User }));
await jest.unstable_mockModule("../src/models/Task.js", () => ({ default: Task }));

const { default: app } = await import("../src/app.js");
const request = (await import("supertest")).default;

beforeEach(() => {
  users.clear();
  nextUserId = 1;
  jest.clearAllMocks();
  Task.aggregate.mockResolvedValue([]);
  Task.find.mockImplementation(() => createTaskQuery([]));
});

describe("Register API", () => {
  test("registers a valid user and returns an authenticated session", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ name: "Test User", email: "test@example.com", password: "password123" })
      .expect(201);

    expect(response.body.user).toMatchObject({
      name: "Test User",
      email: "test@example.com",
      role: "member"
    });
    expect(response.body.user.password).toBeUndefined();
    expect(response.headers["set-cookie"][0]).toContain("pulseworks_token=");
    expect(response.headers["set-cookie"][0]).toContain("HttpOnly");
  });

  test("rejects invalid registration details", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({ name: "A", email: "not-an-email", password: "short" })
      .expect(400);

    expect(response.body.message).toBeTruthy();
    expect(User.create).not.toHaveBeenCalled();
  });
});

describe("Login API", () => {
  test("logs in a registered user with valid credentials", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Test User", email: "test@example.com", password: "password123" })
      .expect(201);

    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: "test@example.com", password: "password123" })
      .expect(200);

    expect(response.body.user.email).toBe("test@example.com");
    expect(response.headers["set-cookie"][0]).toContain("pulseworks_token=");
  });

  test("rejects incorrect credentials and malformed login requests", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Test User", email: "test@example.com", password: "password123" })
      .expect(201);

    await request(app)
      .post("/api/auth/login")
      .send({ email: "test@example.com", password: "incorrect" })
      .expect(401);

    const invalidRequest = await request(app)
      .post("/api/auth/login")
      .send({ email: "invalid", password: "password123" })
      .expect(400);

    expect(invalidRequest.body.message).toBeTruthy();
  });
});

describe("Dashboard API", () => {
  test("returns dashboard counts and recent tasks for an authenticated user", async () => {
    const registration = await request(app)
      .post("/api/auth/register")
      .send({ name: "Test User", email: "test@example.com", password: "password123" })
      .expect(201);
    const cookie = registration.headers["set-cookie"][0].split(";")[0];

    const response = await request(app)
      .get("/api/dashboard")
      .set("Cookie", cookie)
      .expect(200);

    expect(response.body).toEqual({
      counts: { total: 0, pending: 0, inProgress: 0, completed: 0 },
      recentTasks: []
    });
    expect(Task.aggregate).toHaveBeenCalledTimes(1);
  });

  test("rejects requests without a valid session", async () => {
    await request(app).get("/api/dashboard").expect(401);
    await request(app)
      .get("/api/dashboard")
      .set("Cookie", "pulseworks_token=invalid")
      .expect(401);
  });
});
