import assert from "node:assert/strict";
import test from "node:test";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { registerUser, loginUser } from "../controllers/authController.js";
import {
  addProject,
  editProject,
} from "../controllers/projectController.js";
import {
  addTask,
  editTask,
} from "../controllers/taskController.js";

const userId = "6311e1ea-83e4-4a43-92a5-98bb6405a24f";
const taskId = "1bbad5b1-d7a5-4efa-a1bf-fcc9c0f1d45c";

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

async function withMockedQuery(mockQuery, callback) {
  const originalQuery = pool.query;
  pool.query = mockQuery;
  try {
    return await callback();
  } finally {
    pool.query = originalQuery;
  }
}

test("authentication controllers", async (t) => {
  await t.test("registers a user with a hashed password", async () => {
    const calls = [];
    const response = createResponse();

    await withMockedQuery(async (query, values) => {
      calls.push({ query, values });
      if (query.startsWith("SELECT")) return { rows: [] };
      return {
        rows: [{ id: userId, name: "Test User", email: "test@example.com" }],
      };
    }, () =>
      registerUser(
        {
          body: {
            name: " Test User ",
            email: " test@example.com ",
            password: "passphrase",
          },
        },
        response,
      ),
    );

    assert.equal(response.statusCode, 201);
    assert.equal(response.body.user.name, "Test User");
    assert.equal(calls.length, 2);
    assert.equal(calls[0].values[0], "test@example.com");
    assert.notEqual(calls[1].values[2], "passphrase");
    assert.equal(await bcrypt.compare("passphrase", calls[1].values[2]), true);
  });

  await t.test("logs in and returns a verifiable JWT", async () => {
    const previousSecret = process.env.JWT_SECRET;
    const secret = "focusflow-test-secret";
    process.env.JWT_SECRET = secret;
    const passwordHash = await bcrypt.hash("passphrase", 4);
    const response = createResponse();

    try {
      await withMockedQuery(
        async () => ({
          rows: [
            {
              id: userId,
              name: "Test User",
              email: "test@example.com",
              password_hash: passwordHash,
            },
          ],
        }),
        () =>
          loginUser(
            { body: { email: " test@example.com ", password: "passphrase" } },
            response,
          ),
      );
    } finally {
      if (previousSecret === undefined) delete process.env.JWT_SECRET;
      else process.env.JWT_SECRET = previousSecret;
    }

    assert.equal(response.statusCode, 200);
    assert.equal(jwt.verify(response.body.token, secret).id, userId);
  });
});

test("project controllers", async (t) => {
  await t.test("creates a project for the authenticated user", async () => {
    const response = createResponse();

    await withMockedQuery(
      async (_query, values) => ({
        rows: [{ id: taskId, user_id: userId, name: values[1] }],
      }),
      () =>
        addProject(
          { user: { id: userId }, body: { name: "Portfolio" } },
          response,
        ),
    );

    assert.equal(response.statusCode, 201);
    assert.equal(response.body.project.name, "Portfolio");
  });

  await t.test("rejects malformed project IDs without querying the database", async () => {
    const response = createResponse();

    await withMockedQuery(
      async () => {
        assert.fail("Invalid project IDs must not reach PostgreSQL");
      },
      () =>
        editProject(
          {
            user: { id: userId },
            params: { id: "not-a-uuid" },
            body: { name: "Portfolio" },
          },
          response,
        ),
    );

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.message, "Invalid project ID");
  });
});

test("task controllers", async (t) => {
  await t.test("creates a task", async () => {
    const response = createResponse();

    await withMockedQuery(
      async (_query, values) => ({
        rows: [
          {
            id: taskId,
            user_id: userId,
            title: values[2],
            priority: values[4],
            status: values[5],
          },
        ],
      }),
      () =>
        addTask(
          {
            user: { id: userId },
            body: { title: "Write tests", priority: "high" },
          },
          response,
        ),
    );

    assert.equal(response.statusCode, 201);
    assert.equal(response.body.task.title, "Write tests");
    assert.equal(response.body.task.status, "todo");
  });

  await t.test("updates only a task's status", async () => {
    const response = createResponse();

    await withMockedQuery(
      async (query, values) => {
        assert.match(query, /SET status = \$1, updated_at = CURRENT_TIMESTAMP/);
        assert.deepEqual(values, ["done", taskId, userId]);
        return { rows: [{ id: taskId, status: "done" }] };
      },
      () =>
        editTask(
          {
            user: { id: userId },
            params: { id: taskId },
            body: { status: "done" },
          },
          response,
        ),
    );

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.task.status, "done");
  });

  await t.test("rejects invalid due dates before querying the database", async () => {
    const response = createResponse();

    await withMockedQuery(
      async () => {
        assert.fail("Invalid due dates must not reach PostgreSQL");
      },
      () =>
        addTask(
          {
            user: { id: userId },
            body: { title: "Write tests", dueDate: "2026-02-30" },
          },
          response,
        ),
    );

    assert.equal(response.statusCode, 400);
    assert.equal(response.body.message, "Invalid due date");
  });
});
