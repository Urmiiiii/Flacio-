-- Flacio MySQL schema. Use MySQL 8.0+.
-- Every API read/write is routed through the stored procedures below.

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  avatar VARCHAR(1000) NOT NULL DEFAULT '',
  street VARCHAR(255) NULL,
  city VARCHAR(120) NULL,
  state VARCHAR(120) NULL,
  zip_code VARCHAR(32) NULL,
  country VARCHAR(100) NOT NULL DEFAULT 'India',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  slug VARCHAR(140) NOT NULL UNIQUE,
  description TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  category_id INT UNSIGNED NOT NULL,
  name VARCHAR(180) NOT NULL,
  slug VARCHAR(220) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  short_description VARCHAR(500) NOT NULL DEFAULT '',
  price DECIMAL(10,2) NOT NULL,
  discount_price DECIMAL(10,2) NULL,
  hover_image VARCHAR(1000) NOT NULL DEFAULT '',
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  rating DECIMAL(3,2) NOT NULL DEFAULT 0,
  num_reviews INT UNSIGNED NOT NULL DEFAULT 0,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_best_seller TINYINT(1) NOT NULL DEFAULT 0,
  care_level ENUM('Easy','Moderate','Expert') NOT NULL DEFAULT 'Easy',
  light VARCHAR(180) NOT NULL DEFAULT 'Indirect Sunlight',
  water VARCHAR(180) NOT NULL DEFAULT 'Weekly',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  INDEX idx_products_category (category_id),
  INDEX idx_products_featured (is_featured),
  INDEX idx_products_bestseller (is_best_seller),
  INDEX idx_products_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS product_images (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  product_id INT UNSIGNED NOT NULL,
  image_url VARCHAR(2000) NOT NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT fk_product_images_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_product_images_order (product_id, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS product_tags (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  product_id INT UNSIGNED NOT NULL,
  tag VARCHAR(100) NOT NULL,
  CONSTRAINT fk_product_tags_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  INDEX idx_product_tags_product (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS cart_items (
  user_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, product_id),
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS wishlist_items (
  user_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, product_id),
  CONSTRAINT fk_wishlist_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_wishlist_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS orders (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  street VARCHAR(255) NOT NULL,
  city VARCHAR(120) NOT NULL,
  state VARCHAR(120) NOT NULL,
  zip_code VARCHAR(32) NOT NULL,
  country VARCHAR(100) NOT NULL DEFAULT 'India',
  phone VARCHAR(40) NOT NULL DEFAULT '',
  payment_method VARCHAR(80) NOT NULL DEFAULT 'Cash on delivery',
  payment_status ENUM('Pending','Paid','Failed') NOT NULL DEFAULT 'Pending',
  order_status ENUM('Pending','Processing','Shipped','Delivered','Cancelled') NOT NULL DEFAULT 'Pending',
  subtotal DECIMAL(10,2) NOT NULL,
  shipping_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_orders_user_created (user_id, created_at),
  INDEX idx_orders_status (order_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS order_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NULL,
  product_name VARCHAR(180) NOT NULL,
  product_image VARCHAR(2000) NOT NULL DEFAULT '',
  price DECIMAL(10,2) NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
  INDEX idx_order_items_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS razorpay_payments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id INT UNSIGNED NOT NULL UNIQUE,
  razorpay_order_id VARCHAR(64) NULL UNIQUE,
  razorpay_payment_id VARCHAR(64) NULL UNIQUE,
  amount INT UNSIGNED NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  status ENUM('created','paid','failed') NOT NULL DEFAULT 'created',
  failure_reason VARCHAR(500) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_razorpay_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS banners (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  type ENUM('Banner','Offer','Section') NOT NULL DEFAULT 'Banner',
  title VARCHAR(240) NOT NULL,
  text TEXT NULL,
  image VARCHAR(2000) NOT NULL DEFAULT '',
  link VARCHAR(1000) NOT NULL DEFAULT '',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_banners_active_order (is_active, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  subscribed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP PROCEDURE IF EXISTS sp_user_create;
DROP PROCEDURE IF EXISTS sp_user_by_email;
DROP PROCEDURE IF EXISTS sp_user_by_id;
DROP PROCEDURE IF EXISTS sp_user_profile_update;
DROP PROCEDURE IF EXISTS sp_admin_users;
DROP PROCEDURE IF EXISTS sp_admin_user_delete;
DROP PROCEDURE IF EXISTS sp_categories_list;
DROP PROCEDURE IF EXISTS sp_category_create;
DROP PROCEDURE IF EXISTS sp_category_update;
DROP PROCEDURE IF EXISTS sp_category_delete;
DROP PROCEDURE IF EXISTS sp_product_get;
DROP PROCEDURE IF EXISTS sp_products_list;
DROP PROCEDURE IF EXISTS sp_product_create;
DROP PROCEDURE IF EXISTS sp_product_update;
DROP PROCEDURE IF EXISTS sp_product_delete;
DROP PROCEDURE IF EXISTS sp_product_stats;
DROP PROCEDURE IF EXISTS sp_cart_list;
DROP PROCEDURE IF EXISTS sp_cart_add;
DROP PROCEDURE IF EXISTS sp_cart_update;
DROP PROCEDURE IF EXISTS sp_cart_remove;
DROP PROCEDURE IF EXISTS sp_cart_clear;
DROP PROCEDURE IF EXISTS sp_wishlist_list;
DROP PROCEDURE IF EXISTS sp_wishlist_toggle;
DROP PROCEDURE IF EXISTS sp_order_place;
DROP PROCEDURE IF EXISTS sp_orders_list;
DROP PROCEDURE IF EXISTS sp_order_get;
DROP PROCEDURE IF EXISTS sp_order_status_update;
DROP PROCEDURE IF EXISTS sp_banners_list;
DROP PROCEDURE IF EXISTS sp_banner_create;
DROP PROCEDURE IF EXISTS sp_banner_update;
DROP PROCEDURE IF EXISTS sp_banner_delete;
DROP PROCEDURE IF EXISTS sp_newsletter_subscribe;
DROP PROCEDURE IF EXISTS sp_seed_category;
DROP PROCEDURE IF EXISTS sp_seed_user;
DROP PROCEDURE IF EXISTS sp_razorpay_order_start;
DROP PROCEDURE IF EXISTS sp_razorpay_order_attach;
DROP PROCEDURE IF EXISTS sp_razorpay_payment_context;
DROP PROCEDURE IF EXISTS sp_razorpay_payment_paid;
DROP PROCEDURE IF EXISTS sp_razorpay_payment_failed;

DELIMITER $$

CREATE PROCEDURE sp_user_create(IN p_name VARCHAR(160), IN p_email VARCHAR(190), IN p_password_hash VARCHAR(255))
BEGIN
  INSERT INTO users (name,email,password_hash) VALUES (TRIM(p_name),LOWER(TRIM(p_email)),p_password_hash);
  SELECT id AS _id, name, email, role, avatar, street, city, state, zip_code AS zipCode, country,
         created_at AS createdAt, updated_at AS updatedAt
  FROM users WHERE id=LAST_INSERT_ID();
END$$

CREATE PROCEDURE sp_seed_user(IN p_name VARCHAR(160), IN p_email VARCHAR(190), IN p_password_hash VARCHAR(255), IN p_role VARCHAR(10))
BEGIN
  INSERT INTO users(name,email,password_hash,role)
  VALUES(TRIM(p_name),LOWER(TRIM(p_email)),p_password_hash,IF(p_role='admin','admin','user'))
  ON DUPLICATE KEY UPDATE role=IF(p_role='admin','admin',role);
  SELECT id AS _id,name,email,role FROM users WHERE email=LOWER(TRIM(p_email)) LIMIT 1;
END$$

CREATE PROCEDURE sp_user_by_email(IN p_email VARCHAR(190))
BEGIN
  SELECT id AS _id, name, email, password_hash AS passwordHash, role, avatar,
         street, city, state, zip_code AS zipCode, country,
         created_at AS createdAt, updated_at AS updatedAt
  FROM users WHERE email=LOWER(TRIM(p_email)) LIMIT 1;
END$$

CREATE PROCEDURE sp_user_by_id(IN p_id INT UNSIGNED)
BEGIN
  SELECT id AS _id, name, email, role, avatar, street, city, state,
         zip_code AS zipCode, country, created_at AS createdAt, updated_at AS updatedAt
  FROM users WHERE id=p_id LIMIT 1;
END$$

CREATE PROCEDURE sp_user_profile_update(
  IN p_id INT UNSIGNED, IN p_name VARCHAR(160), IN p_email VARCHAR(190), IN p_password_hash VARCHAR(255),
  IN p_avatar VARCHAR(1000), IN p_update_address TINYINT,
  IN p_street VARCHAR(255), IN p_city VARCHAR(120), IN p_state VARCHAR(120), IN p_zip VARCHAR(32), IN p_country VARCHAR(100)
)
BEGIN
  UPDATE users SET
    name=COALESCE(NULLIF(TRIM(p_name),''),name),
    email=COALESCE(NULLIF(LOWER(TRIM(p_email)),''),email),
    password_hash=COALESCE(NULLIF(p_password_hash,''),password_hash),
    avatar=COALESCE(p_avatar,avatar),
    street=IF(p_update_address=1,p_street,street),
    city=IF(p_update_address=1,p_city,city),
    state=IF(p_update_address=1,p_state,state),
    zip_code=IF(p_update_address=1,p_zip,zip_code),
    country=IF(p_update_address=1,COALESCE(NULLIF(p_country,''),'India'),country)
  WHERE id=p_id;
  SELECT id AS _id, name, email, role, avatar, street, city, state,
         zip_code AS zipCode, country, created_at AS createdAt, updated_at AS updatedAt
  FROM users WHERE id=p_id;
END$$

CREATE PROCEDURE sp_admin_users()
BEGIN
  SELECT id AS _id, name, email, role, avatar, created_at AS createdAt, updated_at AS updatedAt
  FROM users ORDER BY created_at DESC;
END$$

CREATE PROCEDURE sp_admin_user_delete(IN p_id INT UNSIGNED)
BEGIN
  DELETE FROM users WHERE id=p_id;
  SELECT ROW_COUNT() AS affectedRows;
END$$

CREATE PROCEDURE sp_categories_list()
BEGIN
  SELECT c.id AS _id, c.name, c.slug, c.description, c.created_at AS createdAt,
         c.updated_at AS updatedAt, COUNT(p.id) AS productCount
  FROM categories c LEFT JOIN products p ON p.category_id=c.id
  GROUP BY c.id ORDER BY c.name;
END$$

CREATE PROCEDURE sp_seed_category(IN p_name VARCHAR(120), IN p_slug VARCHAR(140), IN p_description TEXT)
BEGIN
  INSERT INTO categories(name,slug,description) VALUES(TRIM(p_name),LOWER(TRIM(p_slug)),p_description)
  ON DUPLICATE KEY UPDATE slug=VALUES(slug), description=VALUES(description);
  SELECT id AS _id, name, slug, description FROM categories WHERE name=TRIM(p_name) OR slug=LOWER(TRIM(p_slug)) LIMIT 1;
END$$

CREATE PROCEDURE sp_category_create(IN p_name VARCHAR(120), IN p_slug VARCHAR(140), IN p_description TEXT)
BEGIN
  INSERT INTO categories(name,slug,description) VALUES(TRIM(p_name),LOWER(TRIM(p_slug)),COALESCE(p_description,''));
  SELECT id AS _id, name, slug, description, created_at AS createdAt, updated_at AS updatedAt
  FROM categories WHERE id=LAST_INSERT_ID();
END$$

CREATE PROCEDURE sp_category_update(IN p_id INT UNSIGNED, IN p_name VARCHAR(120), IN p_slug VARCHAR(140), IN p_description TEXT)
BEGIN
  UPDATE categories SET name=TRIM(p_name),slug=LOWER(TRIM(p_slug)),description=COALESCE(p_description,'') WHERE id=p_id;
  SELECT id AS _id, name, slug, description, created_at AS createdAt, updated_at AS updatedAt FROM categories WHERE id=p_id;
END$$

CREATE PROCEDURE sp_category_delete(IN p_id INT UNSIGNED)
BEGIN
  IF EXISTS(SELECT 1 FROM products WHERE category_id=p_id) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='CATEGORY_HAS_PRODUCTS';
  END IF;
  DELETE FROM categories WHERE id=p_id;
  SELECT ROW_COUNT() AS affectedRows;
END$$

CREATE PROCEDURE sp_product_get(IN p_id INT UNSIGNED)
BEGIN
  SELECT p.id AS _id,p.name,p.slug,p.description,p.short_description AS shortDescription,
         p.price,p.discount_price AS discountPrice,c.name AS category,
         COALESCE((SELECT JSON_ARRAYAGG(pi.image_url) FROM product_images pi WHERE pi.product_id=p.id),JSON_ARRAY()) AS images,
         p.hover_image AS hoverImage,p.stock,JSON_ARRAY() AS reviews,p.rating,p.num_reviews AS numReviews,
         p.is_featured AS isFeatured,p.is_best_seller AS isBestSeller,p.care_level AS careLevel,p.light,p.water,
         COALESCE((SELECT JSON_ARRAYAGG(pt.tag) FROM product_tags pt WHERE pt.product_id=p.id),JSON_ARRAY()) AS tags,
         IF(p.discount_price IS NOT NULL AND p.price>p.discount_price,ROUND((p.price-p.discount_price)*100/p.price),0) AS discountPercent,
         p.created_at AS createdAt,p.updated_at AS updatedAt
  FROM products p JOIN categories c ON c.id=p.category_id WHERE p.id=p_id LIMIT 1;
END$$

CREATE PROCEDURE sp_products_list(
  IN p_keyword VARCHAR(180), IN p_category VARCHAR(120), IN p_min DECIMAL(10,2), IN p_max DECIMAL(10,2),
  IN p_sort VARCHAR(30), IN p_page INT UNSIGNED, IN p_limit INT UNSIGNED, IN p_featured TINYINT, IN p_bestseller TINYINT
)
BEGIN
  DECLARE v_offset INT UNSIGNED DEFAULT 0;
  DECLARE v_limit INT UNSIGNED DEFAULT 12;
  SET v_limit=LEAST(GREATEST(COALESCE(p_limit,12),1),200);
  SET v_offset=(GREATEST(COALESCE(p_page,1),1)-1)*v_limit;
  SELECT p.id AS _id,p.name,p.slug,p.description,p.short_description AS shortDescription,
         p.price,p.discount_price AS discountPrice,c.name AS category,
         COALESCE((SELECT JSON_ARRAYAGG(pi.image_url) FROM product_images pi WHERE pi.product_id=p.id ORDER BY pi.sort_order),JSON_ARRAY()) AS images,
         p.hover_image AS hoverImage,p.stock,JSON_ARRAY() AS reviews,p.rating,p.num_reviews AS numReviews,
         p.is_featured AS isFeatured,p.is_best_seller AS isBestSeller,p.care_level AS careLevel,p.light,p.water,
         COALESCE((SELECT JSON_ARRAYAGG(pt.tag) FROM product_tags pt WHERE pt.product_id=p.id),JSON_ARRAY()) AS tags,
         IF(p.discount_price IS NOT NULL AND p.price>p.discount_price,ROUND((p.price-p.discount_price)*100/p.price),0) AS discountPercent,
         p.created_at AS createdAt,p.updated_at AS updatedAt
  FROM products p JOIN categories c ON c.id=p.category_id
  WHERE (p_keyword IS NULL OR p_keyword='' OR p.name LIKE CONCAT('%',p_keyword,'%') OR p.description LIKE CONCAT('%',p_keyword,'%') OR c.name LIKE CONCAT('%',p_keyword,'%'))
    AND (p_category IS NULL OR p_category='' OR c.name=p_category)
    AND (p_min IS NULL OR COALESCE(p.discount_price,p.price)>=p_min)
    AND (p_max IS NULL OR COALESCE(p.discount_price,p.price)<=p_max)
    AND (p_featured=0 OR p.is_featured=1) AND (p_bestseller=0 OR p.is_best_seller=1)
  ORDER BY
    CASE WHEN p_sort='price_asc' THEN COALESCE(p.discount_price,p.price) END ASC,
    CASE WHEN p_sort='price_desc' THEN COALESCE(p.discount_price,p.price) END DESC,
    CASE WHEN p_sort='rating' THEN p.rating END DESC,
    CASE WHEN p_sort='popularity' THEN p.num_reviews END DESC,
    CASE WHEN p_sort='popularity' THEN p.rating END DESC,
    p.created_at DESC
  LIMIT v_limit OFFSET v_offset;
  SELECT COUNT(*) AS total FROM products p JOIN categories c ON c.id=p.category_id
  WHERE (p_keyword IS NULL OR p_keyword='' OR p.name LIKE CONCAT('%',p_keyword,'%') OR p.description LIKE CONCAT('%',p_keyword,'%') OR c.name LIKE CONCAT('%',p_keyword,'%'))
    AND (p_category IS NULL OR p_category='' OR c.name=p_category)
    AND (p_min IS NULL OR COALESCE(p.discount_price,p.price)>=p_min)
    AND (p_max IS NULL OR COALESCE(p.discount_price,p.price)<=p_max)
    AND (p_featured=0 OR p.is_featured=1) AND (p_bestseller=0 OR p.is_best_seller=1);
END$$

CREATE PROCEDURE sp_product_create(IN p_product JSON)
BEGIN
  DECLARE v_category_id INT UNSIGNED;
  DECLARE v_product_id INT UNSIGNED;
  DECLARE v_i INT DEFAULT 0;
  DECLARE v_count INT DEFAULT 0;
  DECLARE v_category VARCHAR(120);
  SET v_category=JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.category'));
  SELECT id INTO v_category_id FROM categories WHERE name=v_category LIMIT 1;
  IF v_category_id IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='CATEGORY_NOT_FOUND'; END IF;
  INSERT INTO products(category_id,name,slug,description,short_description,price,discount_price,hover_image,stock,rating,num_reviews,is_featured,is_best_seller,care_level,light,water)
  VALUES(v_category_id,JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.name')),JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.slug')),
    JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.description')),COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.shortDescription')),''),
    CAST(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.price')) AS DECIMAL(10,2)),NULLIF(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.discountPrice')),'null'),
    COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.hoverImage')),''),CAST(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.stock')),'0') AS UNSIGNED),
    CAST(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.rating')),'0') AS DECIMAL(3,2)),CAST(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.numReviews')),'0') AS UNSIGNED),
    CAST(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.isFeatured')),'false')='true' AS UNSIGNED),
    CAST(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.isBestSeller')),'false')='true' AS UNSIGNED),
    COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.careLevel')),'Easy'),COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.light')),'Indirect Sunlight'),COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.water')),'Weekly'));
  SET v_product_id=LAST_INSERT_ID();
  SET v_count=COALESCE(JSON_LENGTH(JSON_EXTRACT(p_product,'$.images')),0);
  WHILE v_i<v_count DO
    INSERT INTO product_images(product_id,image_url,sort_order) VALUES(v_product_id,JSON_UNQUOTE(JSON_EXTRACT(p_product,CONCAT('$.images[',v_i,']'))),v_i);
    SET v_i=v_i+1;
  END WHILE;
  SET v_i=0; SET v_count=COALESCE(JSON_LENGTH(JSON_EXTRACT(p_product,'$.tags')),0);
  WHILE v_i<v_count DO
    INSERT INTO product_tags(product_id,tag) VALUES(v_product_id,JSON_UNQUOTE(JSON_EXTRACT(p_product,CONCAT('$.tags[',v_i,']'))));
    SET v_i=v_i+1;
  END WHILE;
  SELECT v_product_id AS productId;
END$$

CREATE PROCEDURE sp_product_update(IN p_id INT UNSIGNED,IN p_product JSON)
BEGIN
  DECLARE v_category_id INT UNSIGNED;
  DECLARE v_category VARCHAR(120);
  DECLARE v_i INT DEFAULT 0;
  DECLARE v_count INT DEFAULT 0;
  IF NOT EXISTS(SELECT 1 FROM products WHERE id=p_id) THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='PRODUCT_NOT_FOUND'; END IF;
  IF JSON_CONTAINS_PATH(p_product,'one','$.category') THEN
    SET v_category=JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.category'));
    SELECT id INTO v_category_id FROM categories WHERE name=v_category LIMIT 1;
    IF v_category_id IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='CATEGORY_NOT_FOUND'; END IF;
  ELSE SELECT category_id INTO v_category_id FROM products WHERE id=p_id; END IF;
  UPDATE products SET category_id=v_category_id,
    name=COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.name')),name),
    slug=COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.slug')),slug),
    description=COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.description')),description),
    short_description=COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.shortDescription')),short_description),
    price=COALESCE(CAST(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.price')) AS DECIMAL(10,2)),price),
    discount_price=IF(JSON_CONTAINS_PATH(p_product,'one','$.discountPrice'),NULLIF(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.discountPrice')),'null'),discount_price),
    hover_image=COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.hoverImage')),hover_image),
    stock=COALESCE(CAST(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.stock')) AS UNSIGNED),stock),
    is_featured=COALESCE(CAST(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.isFeatured'))='true' AS UNSIGNED),is_featured),
    is_best_seller=COALESCE(CAST(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.isBestSeller'))='true' AS UNSIGNED),is_best_seller),
    care_level=COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.careLevel')),care_level),
    light=COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.light')),light),water=COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_product,'$.water')),water)
  WHERE id=p_id;
  IF JSON_CONTAINS_PATH(p_product,'one','$.images') THEN
    DELETE FROM product_images WHERE product_id=p_id;
    SET v_i=0; SET v_count=COALESCE(JSON_LENGTH(JSON_EXTRACT(p_product,'$.images')),0);
    WHILE v_i<v_count DO
      INSERT INTO product_images(product_id,image_url,sort_order) VALUES(p_id,JSON_UNQUOTE(JSON_EXTRACT(p_product,CONCAT('$.images[',v_i,']'))),v_i);
      SET v_i=v_i+1;
    END WHILE;
  END IF;
  IF JSON_CONTAINS_PATH(p_product,'one','$.tags') THEN
    DELETE FROM product_tags WHERE product_id=p_id;
    SET v_i=0; SET v_count=COALESCE(JSON_LENGTH(JSON_EXTRACT(p_product,'$.tags')),0);
    WHILE v_i<v_count DO
      INSERT INTO product_tags(product_id,tag) VALUES(p_id,JSON_UNQUOTE(JSON_EXTRACT(p_product,CONCAT('$.tags[',v_i,']'))));
      SET v_i=v_i+1;
    END WHILE;
  END IF;
  SELECT p_id AS productId;
END$$

CREATE PROCEDURE sp_product_delete(IN p_id INT UNSIGNED)
BEGIN
  DELETE FROM products WHERE id=p_id;
  SELECT ROW_COUNT() AS affectedRows;
END$$

CREATE PROCEDURE sp_product_stats()
BEGIN
  SELECT COUNT(*) AS totalProducts,COALESCE(SUM(stock),0) AS totalStock,
         COALESCE(SUM(stock=0),0) AS outOfStock,COALESCE(ROUND(AVG(price),2),0) AS avgPrice,
         COALESCE(SUM(is_featured=1),0) AS featured,COALESCE(SUM(is_best_seller=1),0) AS bestseller
  FROM products;
  SELECT c.name AS category,COUNT(p.id) AS count FROM categories c LEFT JOIN products p ON p.category_id=c.id
  GROUP BY c.id ORDER BY count DESC;
END$$

CREATE PROCEDURE sp_cart_list(IN p_user_id INT UNSIGNED)
BEGIN
  SELECT ci.product_id AS productId,ci.quantity,p.name,p.price,p.discount_price AS discountPrice,p.stock,
         p.category_id AS categoryId,p.hover_image AS hoverImage,
         COALESCE((SELECT JSON_ARRAYAGG(pi.image_url) FROM product_images pi WHERE pi.product_id=p.id ORDER BY pi.sort_order),JSON_ARRAY()) AS images
  FROM cart_items ci JOIN products p ON p.id=ci.product_id WHERE ci.user_id=p_user_id ORDER BY ci.created_at;
END$$

CREATE PROCEDURE sp_cart_add(IN p_user_id INT UNSIGNED,IN p_product_id INT UNSIGNED,IN p_quantity INT UNSIGNED)
BEGIN
  DECLARE v_stock INT UNSIGNED DEFAULT NULL;
  SELECT stock INTO v_stock FROM products WHERE id=p_product_id;
  IF v_stock IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='PRODUCT_NOT_FOUND'; END IF;
  IF v_stock=0 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='OUT_OF_STOCK'; END IF;
  INSERT INTO cart_items(user_id,product_id,quantity) VALUES(p_user_id,p_product_id,LEAST(p_quantity,v_stock))
  ON DUPLICATE KEY UPDATE quantity=LEAST(quantity+VALUES(quantity),v_stock);
END$$

CREATE PROCEDURE sp_cart_update(IN p_user_id INT UNSIGNED,IN p_product_id INT UNSIGNED,IN p_quantity INT)
BEGIN
  DECLARE v_stock INT UNSIGNED DEFAULT NULL;
  IF p_quantity<=0 THEN DELETE FROM cart_items WHERE user_id=p_user_id AND product_id=p_product_id;
  ELSE
    SELECT stock INTO v_stock FROM products WHERE id=p_product_id;
    IF v_stock IS NULL OR v_stock=0 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='OUT_OF_STOCK'; END IF;
    UPDATE cart_items SET quantity=LEAST(p_quantity,v_stock) WHERE user_id=p_user_id AND product_id=p_product_id;
    IF ROW_COUNT()=0 AND NOT EXISTS(SELECT 1 FROM cart_items WHERE user_id=p_user_id AND product_id=p_product_id) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='CART_ITEM_NOT_FOUND';
    END IF;
  END IF;
END$$

CREATE PROCEDURE sp_cart_remove(IN p_user_id INT UNSIGNED,IN p_product_id INT UNSIGNED)
BEGIN DELETE FROM cart_items WHERE user_id=p_user_id AND product_id=p_product_id; END$$
CREATE PROCEDURE sp_cart_clear(IN p_user_id INT UNSIGNED)
BEGIN DELETE FROM cart_items WHERE user_id=p_user_id; END$$

CREATE PROCEDURE sp_wishlist_list(IN p_user_id INT UNSIGNED)
BEGIN
  SELECT p.id AS _id,p.name,p.slug,p.description,p.short_description AS shortDescription,p.price,p.discount_price AS discountPrice,
         c.name AS category,p.stock,p.rating,p.num_reviews AS numReviews,p.is_featured AS isFeatured,p.is_best_seller AS isBestSeller,
         p.care_level AS careLevel,p.light,p.water,
         COALESCE((SELECT JSON_ARRAYAGG(pi.image_url) FROM product_images pi WHERE pi.product_id=p.id ORDER BY pi.sort_order),JSON_ARRAY()) AS images
  FROM wishlist_items wi JOIN products p ON p.id=wi.product_id JOIN categories c ON c.id=p.category_id
  WHERE wi.user_id=p_user_id ORDER BY wi.created_at DESC;
END$$

CREATE PROCEDURE sp_wishlist_toggle(IN p_user_id INT UNSIGNED,IN p_product_id INT UNSIGNED)
BEGIN
  DECLARE v_exists INT DEFAULT 0;
  IF NOT EXISTS(SELECT 1 FROM products WHERE id=p_product_id) THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='PRODUCT_NOT_FOUND'; END IF;
  SELECT COUNT(*) INTO v_exists FROM wishlist_items WHERE user_id=p_user_id AND product_id=p_product_id;
  IF v_exists>0 THEN DELETE FROM wishlist_items WHERE user_id=p_user_id AND product_id=p_product_id; SELECT 'removed' AS action;
  ELSE INSERT INTO wishlist_items(user_id,product_id) VALUES(p_user_id,p_product_id); SELECT 'added' AS action; END IF;
END$$

CREATE PROCEDURE sp_order_place(IN p_user_id INT UNSIGNED,IN p_items JSON,IN p_address JSON,IN p_phone VARCHAR(40),IN p_payment_method VARCHAR(80))
BEGIN
  DECLARE v_i INT DEFAULT 0;
  DECLARE v_count INT DEFAULT 0;
  DECLARE v_product_id INT UNSIGNED;
  DECLARE v_quantity INT UNSIGNED;
  DECLARE v_stock INT UNSIGNED;
  DECLARE v_name VARCHAR(180);
  DECLARE v_image VARCHAR(2000);
  DECLARE v_price DECIMAL(10,2);
  DECLARE v_subtotal DECIMAL(10,2) DEFAULT 0;
  DECLARE v_shipping DECIMAL(10,2) DEFAULT 0;
  DECLARE v_order_id INT UNSIGNED;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;
  IF JSON_TYPE(p_items)<>'ARRAY' OR JSON_LENGTH(p_items)=0 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='NO_ORDER_ITEMS'; END IF;
  IF COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.street')),'')='' OR COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.city')),'')='' OR COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.state')),'')='' OR COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.zipCode')),'')='' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='ADDRESS_REQUIRED';
  END IF;
  START TRANSACTION;
  SET v_count=JSON_LENGTH(p_items);
  WHILE v_i<v_count DO
    SET v_product_id=CAST(JSON_UNQUOTE(JSON_EXTRACT(p_items,CONCAT('$[',v_i,'].product'))) AS UNSIGNED);
    SET v_quantity=CAST(JSON_UNQUOTE(JSON_EXTRACT(p_items,CONCAT('$[',v_i,'].quantity'))) AS UNSIGNED);
    IF v_product_id=0 OR v_quantity=0 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='INVALID_ORDER_QUANTITY'; END IF;
    SET v_stock=NULL;
    SELECT stock,name,COALESCE(discount_price,price),COALESCE((SELECT image_url FROM product_images WHERE product_id=products.id ORDER BY sort_order LIMIT 1),'')
      INTO v_stock,v_name,v_price,v_image FROM products WHERE id=v_product_id FOR UPDATE;
    IF v_stock IS NULL OR v_stock<v_quantity THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='INSUFFICIENT_STOCK'; END IF;
    UPDATE products SET stock=stock-v_quantity WHERE id=v_product_id;
    SET v_subtotal=v_subtotal+(v_price*v_quantity);
    SET v_i=v_i+1;
  END WHILE;
  SET v_shipping=IF(v_subtotal>=999,0,99);
  INSERT INTO orders(user_id,street,city,state,zip_code,country,phone,payment_method,payment_status,order_status,subtotal,shipping_price,total_price)
  VALUES(p_user_id,JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.street')),JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.city')),
    JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.state')),JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.zipCode')),
    COALESCE(NULLIF(JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.country')),''),'India'),COALESCE(p_phone,''),
    IF(p_payment_method IN ('Demo UPI','Demo Cards','Demo Netbanking','Demo Wallet','Demo Pay Later'),p_payment_method,'Cash on delivery'),
    IF(p_payment_method IN ('Demo UPI','Demo Cards','Demo Netbanking','Demo Wallet','Demo Pay Later'),'Paid','Pending'),
    IF(p_payment_method IN ('Demo UPI','Demo Cards','Demo Netbanking','Demo Wallet','Demo Pay Later'),'Processing','Pending'),v_subtotal,v_shipping,v_subtotal+v_shipping);
  SET v_order_id=LAST_INSERT_ID();
  SET v_i=0;
  WHILE v_i<v_count DO
    SET v_product_id=CAST(JSON_UNQUOTE(JSON_EXTRACT(p_items,CONCAT('$[',v_i,'].product'))) AS UNSIGNED);
    SET v_quantity=CAST(JSON_UNQUOTE(JSON_EXTRACT(p_items,CONCAT('$[',v_i,'].quantity'))) AS UNSIGNED);
    SELECT name,COALESCE(discount_price,price),COALESCE((SELECT image_url FROM product_images WHERE product_id=products.id ORDER BY sort_order LIMIT 1),'')
      INTO v_name,v_price,v_image FROM products WHERE id=v_product_id;
    INSERT INTO order_items(order_id,product_id,product_name,product_image,price,quantity)
    VALUES(v_order_id,v_product_id,v_name,v_image,v_price,v_quantity);
    SET v_i=v_i+1;
  END WHILE;
  DELETE FROM cart_items WHERE user_id=p_user_id;
  UPDATE users SET street=JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.street')),city=JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.city')),
    state=JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.state')),zip_code=JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.zipCode')),
    country=COALESCE(NULLIF(JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.country')),''),'India') WHERE id=p_user_id;
  COMMIT;
  SELECT v_order_id AS orderId;
END$$

CREATE PROCEDURE sp_orders_list(IN p_user_id INT UNSIGNED,IN p_admin TINYINT)
BEGIN
  SELECT o.id AS _id,o.user_id AS userId,u.name AS userName,u.email AS userEmail,
    JSON_OBJECT('street',o.street,'city',o.city,'state',o.state,'zipCode',o.zip_code,'country',o.country) AS shippingAddress,
    o.phone,o.payment_method AS paymentMethod,o.payment_status AS paymentStatus,o.order_status AS orderStatus,
    o.subtotal,o.shipping_price AS shippingPrice,o.total_price AS totalPrice,
    COALESCE((SELECT JSON_ARRAYAGG(JSON_OBJECT('product',JSON_OBJECT('_id',oi.product_id,'name',oi.product_name,'images',JSON_ARRAY(oi.product_image)),
      'name',oi.product_name,'image',oi.product_image,'price',oi.price,'quantity',oi.quantity)) FROM order_items oi WHERE oi.order_id=o.id),JSON_ARRAY()) AS orderItems,
    o.created_at AS createdAt,o.updated_at AS updatedAt
  FROM orders o JOIN users u ON u.id=o.user_id
  WHERE p_admin=1 OR o.user_id=p_user_id ORDER BY o.created_at DESC;
END$$

CREATE PROCEDURE sp_order_get(IN p_order_id INT UNSIGNED)
BEGIN
  SELECT o.id AS _id,JSON_OBJECT('_id',u.id,'name',u.name,'email',u.email) AS user,
    JSON_OBJECT('street',o.street,'city',o.city,'state',o.state,'zipCode',o.zip_code,'country',o.country) AS shippingAddress,
    o.phone,o.payment_method AS paymentMethod,o.payment_status AS paymentStatus,o.order_status AS orderStatus,
    o.subtotal,o.shipping_price AS shippingPrice,o.total_price AS totalPrice,
    COALESCE((SELECT JSON_ARRAYAGG(JSON_OBJECT('product',JSON_OBJECT('_id',oi.product_id,'name',oi.product_name,'images',JSON_ARRAY(oi.product_image)),
      'name',oi.product_name,'image',oi.product_image,'price',oi.price,'quantity',oi.quantity)) FROM order_items oi WHERE oi.order_id=o.id),JSON_ARRAY()) AS orderItems,
    o.created_at AS createdAt,o.updated_at AS updatedAt
  FROM orders o JOIN users u ON u.id=o.user_id WHERE o.id=p_order_id LIMIT 1;
END$$

CREATE PROCEDURE sp_order_status_update(IN p_id INT UNSIGNED,IN p_order_status VARCHAR(24),IN p_payment_status VARCHAR(24))
BEGIN
  UPDATE orders SET order_status=COALESCE(NULLIF(p_order_status,''),order_status),payment_status=COALESCE(NULLIF(p_payment_status,''),payment_status) WHERE id=p_id;
  SELECT ROW_COUNT() AS affectedRows;
END$$

CREATE PROCEDURE sp_razorpay_order_start(IN p_user_id INT UNSIGNED,IN p_items JSON,IN p_address JSON,IN p_phone VARCHAR(40))
BEGIN
  DECLARE v_i INT DEFAULT 0;
  DECLARE v_count INT DEFAULT 0;
  DECLARE v_product_id INT UNSIGNED;
  DECLARE v_quantity INT UNSIGNED;
  DECLARE v_stock INT UNSIGNED;
  DECLARE v_name VARCHAR(180);
  DECLARE v_image VARCHAR(2000);
  DECLARE v_price DECIMAL(10,2);
  DECLARE v_subtotal DECIMAL(10,2) DEFAULT 0;
  DECLARE v_shipping DECIMAL(10,2) DEFAULT 0;
  DECLARE v_order_id INT UNSIGNED;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;
  IF JSON_TYPE(p_items)<>'ARRAY' OR JSON_LENGTH(p_items)=0 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='NO_ORDER_ITEMS'; END IF;
  IF COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.street')),'')='' OR COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.city')),'')='' OR COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.state')),'')='' OR COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.zipCode')),'')='' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='ADDRESS_REQUIRED';
  END IF;
  START TRANSACTION;
  SET v_count=JSON_LENGTH(p_items);
  WHILE v_i<v_count DO
    SET v_product_id=CAST(JSON_UNQUOTE(JSON_EXTRACT(p_items,CONCAT('$[',v_i,'].product'))) AS UNSIGNED);
    SET v_quantity=CAST(JSON_UNQUOTE(JSON_EXTRACT(p_items,CONCAT('$[',v_i,'].quantity'))) AS UNSIGNED);
    IF v_product_id=0 OR v_quantity=0 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='INVALID_ORDER_QUANTITY'; END IF;
    SET v_stock=NULL;
    SELECT stock INTO v_stock FROM products WHERE id=v_product_id FOR UPDATE;
    IF v_stock IS NULL OR v_stock<v_quantity THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='INSUFFICIENT_STOCK'; END IF;
    UPDATE products SET stock=stock-v_quantity WHERE id=v_product_id;
    SET v_i=v_i+1;
  END WHILE;
  SET v_i=0;
  WHILE v_i<v_count DO
    SET v_product_id=CAST(JSON_UNQUOTE(JSON_EXTRACT(p_items,CONCAT('$[',v_i,'].product'))) AS UNSIGNED);
    SET v_quantity=CAST(JSON_UNQUOTE(JSON_EXTRACT(p_items,CONCAT('$[',v_i,'].quantity'))) AS UNSIGNED);
    SELECT name,COALESCE(discount_price,price),COALESCE((SELECT image_url FROM product_images WHERE product_id=products.id ORDER BY sort_order LIMIT 1),'')
      INTO v_name,v_price,v_image FROM products WHERE id=v_product_id;
    SET v_subtotal=v_subtotal+(v_price*v_quantity);
    SET v_i=v_i+1;
  END WHILE;
  SET v_shipping=IF(v_subtotal>=999,0,99);
  INSERT INTO orders(user_id,street,city,state,zip_code,country,phone,payment_method,payment_status,order_status,subtotal,shipping_price,total_price)
  VALUES(p_user_id,JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.street')),JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.city')),
    JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.state')),JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.zipCode')),
    COALESCE(NULLIF(JSON_UNQUOTE(JSON_EXTRACT(p_address,'$.country')),''),'India'),COALESCE(p_phone,''),
    'Razorpay','Pending','Pending',v_subtotal,v_shipping,v_subtotal+v_shipping);
  SET v_order_id=LAST_INSERT_ID();
  SET v_i=0;
  WHILE v_i<v_count DO
    SET v_product_id=CAST(JSON_UNQUOTE(JSON_EXTRACT(p_items,CONCAT('$[',v_i,'].product'))) AS UNSIGNED);
    SET v_quantity=CAST(JSON_UNQUOTE(JSON_EXTRACT(p_items,CONCAT('$[',v_i,'].quantity'))) AS UNSIGNED);
    SELECT name,COALESCE(discount_price,price),COALESCE((SELECT image_url FROM product_images WHERE product_id=products.id ORDER BY sort_order LIMIT 1),'')
      INTO v_name,v_price,v_image FROM products WHERE id=v_product_id;
    INSERT INTO order_items(order_id,product_id,product_name,product_image,price,quantity) VALUES(v_order_id,v_product_id,v_name,v_image,v_price,v_quantity);
    SET v_i=v_i+1;
  END WHILE;
  INSERT INTO razorpay_payments(order_id,amount) VALUES(v_order_id,ROUND((v_subtotal+v_shipping)*100));
  SELECT v_order_id AS localOrderId,ROUND((v_subtotal+v_shipping)*100) AS amount,'INR' AS currency;
  COMMIT;
END$$

CREATE PROCEDURE sp_razorpay_order_attach(IN p_order_id INT UNSIGNED,IN p_razorpay_order_id VARCHAR(64),IN p_user_id INT UNSIGNED)
BEGIN
  UPDATE razorpay_payments rp JOIN orders o ON o.id=rp.order_id
    SET rp.razorpay_order_id=p_razorpay_order_id
    WHERE rp.order_id=p_order_id AND o.user_id=p_user_id AND rp.status='created' AND rp.razorpay_order_id IS NULL;
  SELECT ROW_COUNT() AS affectedRows;
END$$

CREATE PROCEDURE sp_razorpay_payment_context(IN p_order_id INT UNSIGNED,IN p_user_id INT UNSIGNED)
BEGIN
  SELECT rp.order_id AS localOrderId,rp.razorpay_order_id AS razorpayOrderId,rp.amount,rp.currency,rp.status
  FROM razorpay_payments rp JOIN orders o ON o.id=rp.order_id
  WHERE rp.order_id=p_order_id AND o.user_id=p_user_id LIMIT 1;
END$$

CREATE PROCEDURE sp_razorpay_payment_paid(IN p_order_id INT UNSIGNED,IN p_razorpay_payment_id VARCHAR(64))
BEGIN
  UPDATE razorpay_payments SET status='paid',razorpay_payment_id=p_razorpay_payment_id,failure_reason=''
    WHERE order_id=p_order_id AND status='created';
  IF ROW_COUNT()=1 THEN
    UPDATE orders SET payment_status='Paid',order_status='Processing' WHERE id=p_order_id;
    DELETE ci FROM cart_items ci JOIN orders o ON o.user_id=ci.user_id WHERE o.id=p_order_id;
    SELECT 1 AS paid;
  ELSE
    SELECT IF(EXISTS(SELECT 1 FROM razorpay_payments WHERE order_id=p_order_id AND status='paid' AND razorpay_payment_id=p_razorpay_payment_id),1,0) AS paid;
  END IF;
END$$

CREATE PROCEDURE sp_razorpay_payment_failed(IN p_order_id INT UNSIGNED,IN p_user_id INT UNSIGNED,IN p_reason VARCHAR(500))
BEGIN
  DECLARE v_changed INT DEFAULT 0;
  START TRANSACTION;
  UPDATE razorpay_payments rp JOIN orders o ON o.id=rp.order_id
    SET rp.status='failed',rp.failure_reason=LEFT(COALESCE(p_reason,'Payment cancelled'),500)
    WHERE rp.order_id=p_order_id AND o.user_id=p_user_id AND rp.status='created';
  SET v_changed=ROW_COUNT();
  IF v_changed=1 THEN
    UPDATE products p JOIN (
      SELECT product_id,SUM(quantity) AS quantity FROM order_items WHERE order_id=p_order_id AND product_id IS NOT NULL GROUP BY product_id
    ) oi ON oi.product_id=p.id SET p.stock=p.stock+oi.quantity;
    UPDATE orders SET payment_status='Failed',order_status='Cancelled' WHERE id=p_order_id;
  END IF;
  COMMIT;
  SELECT v_changed AS affectedRows;
END$$

CREATE PROCEDURE sp_banners_list(IN p_all TINYINT)
BEGIN
  SELECT id AS _id,type,title,text,image,link,is_active AS isActive,sort_order AS `order`,created_at AS createdAt,updated_at AS updatedAt
  FROM banners WHERE p_all=1 OR is_active=1 ORDER BY sort_order,created_at DESC;
END$$

CREATE PROCEDURE sp_banner_create(IN p_banner JSON)
BEGIN
  INSERT INTO banners(type,title,text,image,link,is_active,sort_order)
  VALUES(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_banner,'$.type')),'Banner'),JSON_UNQUOTE(JSON_EXTRACT(p_banner,'$.title')),
    COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_banner,'$.text')),''),COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_banner,'$.image')),''),
    COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_banner,'$.link')),''),CAST(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_banner,'$.isActive')),'true')='true' AS UNSIGNED),
    CAST(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_banner,'$.order')),'0') AS SIGNED));
  SELECT id AS _id,type,title,text,image,link,is_active AS isActive,sort_order AS `order`,created_at AS createdAt,updated_at AS updatedAt
  FROM banners WHERE id=LAST_INSERT_ID();
END$$

CREATE PROCEDURE sp_banner_update(IN p_id INT UNSIGNED,IN p_banner JSON)
BEGIN
  UPDATE banners SET
    type=COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_banner,'$.type')),type),
    title=COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_banner,'$.title')),title),
    text=COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_banner,'$.text')),text),
    image=COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_banner,'$.image')),image),
    link=COALESCE(JSON_UNQUOTE(JSON_EXTRACT(p_banner,'$.link')),link),
    is_active=COALESCE(CAST(JSON_UNQUOTE(JSON_EXTRACT(p_banner,'$.isActive'))='true' AS UNSIGNED),is_active),
    sort_order=COALESCE(CAST(JSON_UNQUOTE(JSON_EXTRACT(p_banner,'$.order')) AS SIGNED),sort_order)
  WHERE id=p_id;
  SELECT id AS _id,type,title,text,image,link,is_active AS isActive,sort_order AS `order`,created_at AS createdAt,updated_at AS updatedAt FROM banners WHERE id=p_id;
END$$

CREATE PROCEDURE sp_banner_delete(IN p_id INT UNSIGNED)
BEGIN DELETE FROM banners WHERE id=p_id; SELECT ROW_COUNT() AS affectedRows; END$$

CREATE PROCEDURE sp_newsletter_subscribe(IN p_email VARCHAR(190))
BEGIN
  INSERT INTO newsletter_subscribers(email) VALUES(LOWER(TRIM(p_email))) ON DUPLICATE KEY UPDATE email=VALUES(email);
  SELECT id,email,subscribed_at AS subscribedAt FROM newsletter_subscribers WHERE email=LOWER(TRIM(p_email));
END$$

DELIMITER ;
