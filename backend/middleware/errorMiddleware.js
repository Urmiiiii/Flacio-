const errorHandler = (err, req, res, next) => {
  const mysqlMessage = err.sqlMessage || err.message || '';
  const domainErrors = {
    PRODUCT_NOT_FOUND: [404, 'Product not found'],
    CATEGORY_NOT_FOUND: [404, 'Category not found'],
    CART_ITEM_NOT_FOUND: [404, 'Item not in cart'],
    OUT_OF_STOCK: [409, 'This product is out of stock'],
    INSUFFICIENT_STOCK: [409, 'A product is unavailable or has insufficient stock. Please refresh your cart.'],
    CATEGORY_HAS_PRODUCTS: [409, 'Move or delete this category’s products before removing it'],
    NO_ORDER_ITEMS: [400, 'No order items'],
    ADDRESS_REQUIRED: [400, 'Complete your shipping address before placing the order'],
    INVALID_ORDER_QUANTITY: [400, 'Quantity must be a positive whole number'],
  };
  let statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
  let message = err.message || 'Internal Server Error';

  if (domainErrors[mysqlMessage]) [statusCode, message] = domainErrors[mysqlMessage];
  else if (err.code === 'ER_DUP_ENTRY') {
    statusCode = 409;
    message = mysqlMessage.includes('email') ? 'That email address is already in use' : 'A record with this value already exists';
  } else if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_ROW_IS_REFERENCED_2') {
    statusCode = 409;
    message = 'This record is still in use and cannot be changed';
  }

  res.status(statusCode).json({
    message: process.env.NODE_ENV === 'production' && statusCode === 500 ? 'Internal Server Error' : message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = { errorHandler };
