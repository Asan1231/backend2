function getInfo(req, res) {
  res.json({
    data: {
      student: 'Assan Dairabayev',
      group: 'SE-2533',
      variant: 4,
      resource: 'products',
      endpoints: [
        'GET /',
        'GET /api/products',
        'GET /api/products?category=<value>',
        'GET /api/products/:id',
        'POST /api/products',
        'PUT /api/products/:id',
        'PATCH /api/products/:id',
        'DELETE /api/products/:id',
      ],
    },
  });
}

module.exports = { getInfo };
