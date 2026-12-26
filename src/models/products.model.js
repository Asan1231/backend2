const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'products.json');

// Fields not listed here are ignored and not saved.
const FIELDS = {
  name: { type: 'string', required: true },
  category: { type: 'string', required: true },
  price: { type: 'number', required: true, min: 0 },
  inStock: { type: 'boolean', required: false },
};

let queue = Promise.resolve();

// Runs file operations one at a time, so two requests that arrive together
// cannot overwrite each other's changes.
function enqueue(operation) {
  const result = queue.then(operation);
  // The caller gets the error through `result`; the queue itself must keep going.
  queue = result.catch(() => {});
  return result;
}

async function readFile() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw err;
    }
    await writeFile([]);
    return [];
  }
}

// Writes to a temporary file first, so a crash cannot leave a half-written data file.
async function writeFile(products) {
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(tempFile, `${JSON.stringify(products, null, 2)}\n`);
  await fs.rename(tempFile, DATA_FILE);
}

async function findAll({ category } = {}) {
  const products = await enqueue(readFile);
  if (category === undefined) {
    return products;
  }
  const wanted = String(category).toLowerCase();
  return products.filter((product) => product.category.toLowerCase() === wanted);
}

async function findById(id) {
  const products = await enqueue(readFile);
  return products.find((product) => product.id === id) ?? null;
}

function create(fields) {
  return enqueue(async () => {
    const products = await readFile();
    const now = new Date().toISOString();
    const product = { id: crypto.randomUUID(), ...fields, createdAt: now, updatedAt: now };
    products.push(product);
    await writeFile(products);
    return product;
  });
}

// Finds a product, swaps it for the result of buildProduct(current) and saves the file.
// Returns null if there is no product with this id.
function change(id, buildProduct) {
  return enqueue(async () => {
    const products = await readFile();
    const index = products.findIndex((product) => product.id === id);
    if (index === -1) {
      return null;
    }
    products[index] = buildProduct(products[index]);
    await writeFile(products);
    return products[index];
  });
}

function replace(id, fields) {
  return change(id, (current) => ({
    id: current.id,
    ...fields,
    createdAt: current.createdAt,
    updatedAt: new Date().toISOString(),
  }));
}

function update(id, fields) {
  return change(id, (current) => ({
    ...current,
    ...fields,
    updatedAt: new Date().toISOString(),
  }));
}

function remove(id) {
  return enqueue(async () => {
    const products = await readFile();
    const remaining = products.filter((product) => product.id !== id);
    if (remaining.length === products.length) {
      return false;
    }
    await writeFile(remaining);
    return true;
  });
}

// Returns an error message for one field, or null if the value is valid.
function checkField(name, value, rule) {
  if (typeof value !== rule.type) {
    return `${name} must be a ${rule.type}`;
  }
  if (rule.type === 'string' && value.trim() === '') {
    return `${name} must not be empty`;
  }
  if (rule.min !== undefined && value < rule.min) {
    return `${name} must be >= ${rule.min}`;
  }
  return null;
}

// partial = false (POST, PUT): every required field must be present.
// partial = true (PATCH): only the fields that were sent are checked.
// Returns every problem found and an object with only the allowed fields.
function validateProduct(body, { partial = false } = {}) {
  const errors = [];
  const value = {};

  for (const [name, rule] of Object.entries(FIELDS)) {
    if (!Object.hasOwn(body, name)) {
      if (rule.required && !partial) {
        errors.push(`${name} is required`);
      }
      continue;
    }

    const error = checkField(name, body[name], rule);
    if (error) {
      errors.push(error);
    } else {
      value[name] = rule.type === 'string' ? body[name].trim() : body[name];
    }
  }

  const fieldNames = Object.keys(FIELDS);
  if (partial && !fieldNames.some((name) => Object.hasOwn(body, name))) {
    errors.push(`body must contain at least one of: ${fieldNames.join(', ')}`);
  }

  return { errors, value };
}

module.exports = { findAll, findById, create, replace, update, remove, validateProduct };
