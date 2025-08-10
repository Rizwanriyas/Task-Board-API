# Collaborative Task Board API

**Tech Stack:** TypeScript, Node.js, Express, MongoDB (Mongoose), Redis, Socket.io

---

## Setup Instructions

1. Copy `.env.example` to `.env` and fill in your environment variables:

2. Install dependencies:

```bash
npm install
npm run dev

3. Create Board
Method: POST

URL: http://localhost:5000/boards

Headers:

Content-Type: application/json

Body (raw JSON):
{
  "title": "Marketing Board",
  "members": ["64d7a4e9f1e8c15a5c123456", "64d7a4e9f1e8c15a5c123457"]
}
Description: Creates a new board with a title and an array of member user IDs (MongoDB ObjectIds).

Response: Returns the created board object.

4. Create Task
Method: POST

URL: http://localhost:5000/boards/<boardId>/task

Headers:

Content-Type: application/json

Body (raw JSON):

{
  "title": "Setup backend",
  "description": "Initialize Node.js and Express",
  "status": "todo"
}
Description: Creates a new task inside the board specified by boardId.

Response: Returns the created task object.

5. Fetch Tasks (with filtering, searching, sorting, pagination)
Method: GET

URL: http://localhost:5000/boards/<boardId>/tasks

Query Parameters (optional):

status: todo | in-progress | done

search: keyword to search in title or description (case-insensitive)

sort: asc or desc (sort by creation date)

page: page number for pagination (default 1)

limit: number of tasks per page (default 20)

Example URL:
http://localhost:5000/boards/64d7a4e9f1e8c15a5c123456/tasks?status=todo&search=backend&sort=desc&page=1&limit=10
Response: JSON object with keys:

fromCache: true if data served from Redis cache, else false

items: array of task objects

total: total number of tasks matching query

page: current page number

limit: number of tasks per page



#Features
Redis caching: Caches task lists per board + query for 60 seconds to improve performance. Cache invalidates on new task creation.

Socket.io real-time updates: Broadcasts taskCreated event to all connected board members when a new task is created.

Data validation: Ensures proper ObjectId usage and schema validation with Mongoose.

#Notes
Make sure MongoDB and Redis servers are running and accessible via your connection strings in .env.

Use valid MongoDB ObjectIds for user IDs in members array when creating boards.

Socket.io events allow real-time collaboration (connect a client to listen for taskCreated).
```
