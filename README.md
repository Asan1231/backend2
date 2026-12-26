# Assignment 2 - Products API with Express

| | |
|---|---|
| Student | Assan Dairabayev |
| Group | SE-2533 |
| Last digit of student ID | 4 |
| Variant | 4 - Products, `/api/products`, filter by `category` |

The Products API from Assignment 1, rebuilt with Express 5 in an MVC structure. Express is the only runtime dependency. Records are stored in `data/products.json`.

## How to install and run

Node.js 22 or newer is required.

```bash
npm install     # installs Express
npm start       # node src/server.js
npm run dev     # node --watch src/server.js, restarts on file changes
```

The server listens on `process.env.PORT`, or on port 3000 if it is not set.

## Endpoints

| Method | Path | Action | Success | Errors |
|---|---|---|---|---|
| GET | `/` | API info | 200 | - |
| GET | `/api/products` | List products, optional `?category=` filter (case-insensitive) | 200 | - |
| GET | `/api/products/:id` | Get one product | 200 | 404 |
| POST | `/api/products` | Create a product | 201 + `Location` | 400 |
| PUT | `/api/products/:id` | Replace a product, all required fields | 200 | 400, 404 |
| PATCH | `/api/products/:id` | Update only the fields sent | 200 | 400, 404 |
| DELETE | `/api/products/:id` | Delete a product | 204 | 404 |

An unsupported method on these paths returns 405 with an `Allow` header. Any other path returns 404. Every response has an `X-Request-Id` header.

Validation runs before the controller, so an invalid body returns 400 even when the id does not exist.

### Product fields

| Field | Type | Required | Rule |
|---|---|---|---|
| `name` | string | yes | not empty |
| `category` | string | yes | not empty |
| `price` | number | yes | `>= 0` |
| `inStock` | boolean | no | `true` or `false` |

`id`, `createdAt` and `updatedAt` are set by the server. Values sent for them are ignored.

## Architecture

Every request first passes through the middleware registered in `app.js`: `requestId` gives it an id, `logger` waits for the response to finish and prints one line, and `express.json()` parses the body. The router in `routes/products.routes.js` then matches the method and path; for POST, PUT and PATCH it runs the `validate` middleware, which applies the rules from the model. The controller reads `req`, calls the model and chooses the status code and JSON response. The model is the only layer that works with `data/products.json`, and it knows nothing about `req` or `res`. Unknown paths reach `notFound`, and errors thrown in any layer, including async code, reach `errorHandler`, which is registered last.

```
src/
  app.js          creates the app, registers middleware and routes
  server.js       reads PORT and starts the app
  routes/         method + path -> middleware and controller
  controllers/    req -> model -> status code and JSON response
  models/         data access and validation rules
  middleware/     requestId, logger, validate, methodNotAllowed, notFound, errorHandler
data/             products.json, 6 sample products
postman/          Postman collection v2.1
```

## What Express replaced

| Written by hand in Assignment 1 | Express in Assignment 2 |
|---|---|
| Collecting body chunks and calling `JSON.parse` (`parseJsonBody`) | `express.json()` |
| Splitting the path and matching patterns with `:id` (`router.js`) | `express.Router()` and `req.params` |
| `new URL(req.url, ...)` and `searchParams` | `req.path` and `req.query` |
| `sendJson()` with `Content-Type`, `Content-Length` and `JSON.stringify` | `res.status().json()` |
| `try/catch` around every handler call | Express 5 passes a rejected promise to the error handler |

## Postman

Import `postman/assignment2.postman_collection.json`. Run the **Endpoints** folder from top to bottom: "Create product" saves the new id into the `productId` variable, and the next requests use it. **Error cases** contains invalid JSON, validation error, product not found, unsupported method and unknown path.

## AI usage statement

Claude (Anthropic) was used to write the code, this README and the Postman collection from the assignment description.
