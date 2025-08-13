-- Active: 1721323126780@@localhost@3306@florarte_dev
DROP DATABASE IF EXISTS `florarte_dev`;
CREATE DATABASE `florarte_dev`;
USE `florarte_dev`;

-- Tabla de Usuarios
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `first_name` VARCHAR(50) NOT NULL,
  `last_name` VARCHAR(50) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `phone` VARCHAR(15) NULL,
  `password_hash` VARCHAR(255) NULL,
  `role` ENUM('customer', 'admin', 'delivery') NOT NULL DEFAULT 'customer',
  `profile_pic_url` VARCHAR(255) NULL,
  `firebase_uid` VARCHAR(255) UNIQUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE,
  `deleted_at` TIMESTAMP NULL
);

-- Tabla de Categorías de Productos
CREATE TABLE `categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL UNIQUE,
  `slug` VARCHAR(100) NOT NULL UNIQUE,
  `prefix` VARCHAR(5) NOT NULL UNIQUE,
  `description` TEXT,
  `image_url` VARCHAR(255)
);

-- Tabla de Productos
CREATE TABLE `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL UNIQUE,
  `code` VARCHAR(20) UNIQUE,
  `description` TEXT,
  `price` DECIMAL(10, 2) NOT NULL,
  `sale_price` DECIMAL(10, 2),
  `stock` INT NOT NULL DEFAULT 0,
  `category_id` INT,
  `status` ENUM('publicado', 'oculto', 'borrador') NOT NULL DEFAULT 'borrador',
  `dimensions` VARCHAR(100),
  `includes` TEXT,
  `care` TEXT,
  `color_description` VARCHAR(255),
  `quantity_description` VARCHAR(255),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE,
  `deleted_at` TIMESTAMP NULL,
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`)
);

-- Tabla para Múltiples Imágenes por Producto
CREATE TABLE `product_images` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `product_id` INT NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `alt_text` VARCHAR(255),
  `is_primary` BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
);

-- Tabla de Etiquetas
CREATE TABLE `tags` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL UNIQUE
);

-- Tabla de Unión para Productos y Etiquetas (Muchos a Muchos)
CREATE TABLE `product_tags` (
  `product_id` INT,
  `tag_id` INT,
  PRIMARY KEY (`product_id`, `tag_id`),
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`tag_id`) REFERENCES `tags`(`id`) ON DELETE CASCADE
);

-- Tabla de Direcciones de Envío
CREATE TABLE `addresses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `recipient_name` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(15) NOT NULL,
  `street_name` VARCHAR(255) NOT NULL,
  `street_number` VARCHAR(50) NOT NULL,
  `interior_number` VARCHAR(50),
  `neighborhood` VARCHAR(100) NOT NULL,
  `city` VARCHAR(100) NOT NULL,
  `state` VARCHAR(100) NOT NULL,
  `postal_code` VARCHAR(10) NOT NULL,
  `address_type` ENUM('casa', 'hotel', 'restaurante', 'oficina', 'hospital', 'capilla-funeral', 'escuela-universidad', 'banco', 'departamento', 'otro') NOT NULL,
  `reference_notes` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);

-- Tabla de Cupones
CREATE TABLE `coupons` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `description` TEXT,
  `discount_type` ENUM('percentage', 'fixed') NOT NULL,
  `discount_value` DECIMAL(10, 2) NOT NULL,
  `valid_from` DATETIME NOT NULL,
  `valid_until` DATETIME NOT NULL,
  `max_uses` INT,
  `uses_count` INT NOT NULL DEFAULT 0,
  `scope` ENUM('global', 'specific') NOT NULL DEFAULT 'global',
  `user_id` INT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_by` INT,
  `updated_by` INT,
  `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE,
  `deleted_at` TIMESTAMP NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL
);

-- Tabla de Pedidos
CREATE TABLE `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `address_id` INT NOT NULL,
  `coupon_id` INT,
  `status` ENUM('processing', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'processing',
  `subtotal` DECIMAL(10, 2) NOT NULL,
  `discount` DECIMAL(10, 2) DEFAULT 0.00,
  `shipping_cost` DECIMAL(10, 2) DEFAULT 0.00,
  `total` DECIMAL(10, 2) NOT NULL,
  `delivery_date` DATE NOT NULL,
  `delivery_time_slot` VARCHAR(100) NOT NULL,
  `dedication` TEXT,
  `is_anonymous` BOOLEAN DEFAULT FALSE,
  `signature` VARCHAR(100),
  `delivery_driver_id` INT NULL,
  `delivery_notes` TEXT NULL,
  `delivered_at` DATETIME NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `created_by` INT,
  `updated_by` INT,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`),
  FOREIGN KEY (`address_id`) REFERENCES `addresses`(`id`),
  FOREIGN KEY (`coupon_id`) REFERENCES `coupons`(`id`),
  FOREIGN KEY (`delivery_driver_id`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`updated_by`) REFERENCES `users`(`id`) ON DELETE SET NULL
);

-- Tabla de Artículos del Pedido
CREATE TABLE `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `quantity` INT NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`)
);

-- Tabla de Pagos
CREATE TABLE `payments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `provider` VARCHAR(50) NOT NULL,
  `transaction_id` VARCHAR(255) NOT NULL,
  `amount` DECIMAL(10, 2) NOT NULL,
  `status` ENUM('pending', 'completed', 'failed') NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE
);

-- Tabla de Reembolsos
CREATE TABLE `refunds` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `payment_id` INT NOT NULL,
  `provider` VARCHAR(50) NOT NULL,
  `provider_refund_id` VARCHAR(255),
  `amount` DECIMAL(10, 2) NOT NULL,
  `reason` TEXT,
  `status` ENUM('pending', 'completed', 'failed') NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`),
  FOREIGN KEY (`payment_id`) REFERENCES `payments`(`id`)
);

-- Tabla para Notificaciones de Stock
CREATE TABLE `stock_notifications` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `product_id` INT NOT NULL,
  `notified` BOOLEAN DEFAULT FALSE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `user_product` (`user_id`, `product_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
);

-- Tabla de Lista de Deseos
CREATE TABLE `wishlist` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `product_id` INT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY `user_product_wishlist` (`user_id`, `product_id`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE
);

-- Tabla para Zonas de Envío
CREATE TABLE `shipping_zones` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `postal_code` VARCHAR(10) NOT NULL UNIQUE,
  `locality` VARCHAR(255) NOT NULL,
  `shipping_cost` DECIMAL(10, 2) NOT NULL DEFAULT 0.00
);

-- Tabla de Tokens de Refresco para Sesiones
CREATE TABLE `refresh_tokens` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `token` VARCHAR(255) NOT NULL,
    `expires_at` DATETIME NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY (`token`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);

-- Tabla para Tokens de Reseteo de Contraseña
CREATE TABLE `password_reset_tokens` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `token` VARCHAR(255) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);

-- Tabla de Auditoría
CREATE TABLE `audit_log` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT,
  `action_type` VARCHAR(50),
  `entity_type` VARCHAR(50),
  `entity_id` VARCHAR(255),
  `details` JSON,
  `timestamp` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
);

-- Inserción de datos iniciales
INSERT INTO `categories` (`name`, `slug`, `prefix`, `description`, `image_url`) VALUES
('Arreglos', 'arreglos', 'ARR', 'Diseños florales para toda ocasión.', 'https://placehold.co/400x300.png'),
('Ramos', 'ramos', 'RMO', 'Ramos frescos y elegantes.', 'https://placehold.co/400x300.png'),
('Plantas', 'plantas', 'PLN', 'Plantas para decorar y dar vida.', 'https://placehold.co/400x300.png'),
('Paquetes', 'paquetes', 'PQT', 'Combos de flores y regalos.', 'https://placehold.co/400x300.png'),
('Complementos', 'complemento', 'CMP', 'Extras para acompañar tu regalo.', 'https://placehold.co/400x300.png');


DELIMITER $$

-- Procedimiento Almacenado para Crear un Producto y su Slug
CREATE PROCEDURE `CreateProduct`(
    IN `p_name` VARCHAR(255),
    IN `p_description` TEXT,
    IN `p_price` DECIMAL(10, 2),
    IN `p_sale_price` DECIMAL(10, 2),
    IN `p_stock` INT,
    IN `p_category_id` INT,
    IN `p_status` ENUM('publicado', 'oculto', 'borrador'),
    IN `p_dimensions` VARCHAR(100),
    IN `p_includes` TEXT,
    IN `p_care` TEXT,
    IN `p_color_description` VARCHAR(255),
    IN `p_quantity_description` VARCHAR(255)
)
BEGIN
    DECLARE v_slug VARCHAR(255);
    DECLARE v_code VARCHAR(20);
    DECLARE v_category_prefix VARCHAR(5);
    DECLARE v_next_id INT;
    SET v_slug = REPLACE(LOWER(p_name), ' ', '-');
    SET v_slug = REGEXP_REPLACE(v_slug, '[^a-z0-9\\-]+', '');
    
    -- Ensure slug is unique
    WHILE EXISTS (SELECT 1 FROM products WHERE slug = v_slug) DO
        SET v_slug = CONCAT(v_slug, '-', FLOOR(1000 + RAND() * 9000));
    END WHILE;
    
    -- Generate Product Code
    SELECT prefix INTO v_category_prefix FROM categories WHERE id = p_category_id;
    SELECT COALESCE(MAX(CAST(SUBSTRING_INDEX(code, '-', -1) AS UNSIGNED)), 0) + 1 INTO v_next_id 
    FROM products 
    WHERE category_id = p_category_id;
    
    SET v_code = CONCAT('FLR-', v_category_prefix, '-', LPAD(v_next_id, 4, '0'));

    INSERT INTO products (name, slug, code, description, price, sale_price, stock, category_id, status, dimensions, includes, care, color_description, quantity_description)
    VALUES (p_name, v_slug, v_code, p_description, p_price, p_sale_price, p_stock, p_category_id, p_status, p_dimensions, p_includes, p_care, p_color_description, p_quantity_description);
    
    SELECT LAST_INSERT_ID() as id, v_slug as slug;
END$$

-- Procedimiento Almacenado para Actualizar un Producto
CREATE PROCEDURE `UpdateProduct`(
    IN `p_product_id` INT,
    IN `p_name` VARCHAR(255),
    IN `p_description` TEXT,
    IN `p_price` DECIMAL(10, 2),
    IN `p_sale_price` DECIMAL(10, 2),
    IN `p_stock` INT,
    IN `p_status` ENUM('publicado', 'oculto', 'borrador'),
    IN `p_category_id` INT,
    IN `p_dimensions` VARCHAR(100),
    IN `p_includes` TEXT,
    IN `p_care` TEXT,
    IN `p_color_description` VARCHAR(255),
    IN `p_quantity_description` VARCHAR(255),
    IN `p_updated_by` INT
)
BEGIN
    DECLARE v_slug VARCHAR(255);
    DECLARE v_current_category_id INT;
    DECLARE v_code VARCHAR(20);
    DECLARE v_category_prefix VARCHAR(5);
    DECLARE v_next_id INT;

    SELECT category_id INTO v_current_category_id FROM products WHERE id = p_product_id;

    -- Generate new slug if name changes
    SET v_slug = REPLACE(LOWER(p_name), ' ', '-');
    SET v_slug = REGEXP_REPLACE(v_slug, '[^a-z0-9\\-]+', '');
    WHILE EXISTS (SELECT 1 FROM products WHERE slug = v_slug AND id != p_product_id) DO
        SET v_slug = CONCAT(v_slug, '-', FLOOR(1000 + RAND() * 9000));
    END WHILE;

    -- Generate new code if category changes
    IF v_current_category_id != p_category_id THEN
        SELECT prefix INTO v_category_prefix FROM categories WHERE id = p_category_id;
        SELECT COALESCE(MAX(CAST(SUBSTRING_INDEX(code, '-', -1) AS UNSIGNED)), 0) + 1 INTO v_next_id 
        FROM products 
        WHERE category_id = p_category_id;
        SET v_code = CONCAT('FLR-', v_category_prefix, '-', LPAD(v_next_id, 4, '0'));
    ELSE
        SELECT code INTO v_code FROM products WHERE id = p_product_id;
    END IF;

    UPDATE products SET
        name = p_name,
        slug = v_slug,
        code = v_code,
        description = p_description,
        price = p_price,
        sale_price = p_sale_price,
        stock = p_stock,
        status = p_status,
        category_id = p_category_id,
        dimensions = p_dimensions,
        includes = p_includes,
        care = p_care,
        color_description = p_color_description,
        quantity_description = p_quantity_description
    WHERE id = p_product_id;

    SELECT v_slug AS new_slug;
END$$

-- Procedimiento para asignar etiquetas a un producto
CREATE PROCEDURE `AssignTagsToProduct`(IN `p_product_id` INT, IN `p_tag_names` TEXT)
BEGIN
    DECLARE single_tag_name VARCHAR(255);
    DECLARE done INT DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT TRIM(SUBSTRING_INDEX(SUBSTRING_INDEX(p_tag_names, ',', n.digit+1), ',', -1))
    FROM (
        SELECT 0 digit UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL
        SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9
    ) n
    WHERE n.digit < LENGTH(p_tag_names) - LENGTH(REPLACE(p_tag_names, ',', '')) + 1;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    -- Primero, eliminamos las etiquetas existentes para este producto para evitar duplicados.
    DELETE FROM product_tags WHERE product_id = p_product_id;

    OPEN cur;
    read_loop: LOOP
        FETCH cur INTO single_tag_name;
        IF done THEN
            LEAVE read_loop;
        END IF;

        -- Insertar la etiqueta si no existe
        INSERT IGNORE INTO tags (name) VALUES (single_tag_name);

        -- Asociar la etiqueta con el producto
        INSERT INTO product_tags (product_id, tag_id)
        SELECT p_product_id, id FROM tags WHERE name = single_tag_name;
    END LOOP;
    CLOSE cur;
END$$


-- Procedimiento para Crear un Pedido Completo
CREATE PROCEDURE `CreateFullOrder`(
    IN p_user_id INT,
    IN p_address_id INT,
    IN p_coupon_id INT,
    IN p_status ENUM('processing', 'shipped', 'delivered', 'cancelled'),
    IN p_subtotal DECIMAL(10,2),
    IN p_discount DECIMAL(10,2),
    IN p_shipping_cost DECIMAL(10,2),
    IN p_total DECIMAL(10,2),
    IN p_delivery_date DATE,
    IN p_delivery_time_slot VARCHAR(100),
    IN p_dedication TEXT,
    IN p_is_anonymous BOOLEAN,
    IN p_signature VARCHAR(100)
)
BEGIN
    INSERT INTO orders (
        user_id, address_id, coupon_id, status, subtotal, discount, 
        shipping_cost, total, delivery_date, delivery_time_slot, 
        dedication, is_anonymous, signature, created_by, updated_by
    ) VALUES (
        p_user_id, p_address_id, p_coupon_id, p_status, p_subtotal, p_discount,
        p_shipping_cost, p_total, p_delivery_date, p_delivery_time_slot,
        p_dedication, p_is_anonymous, p_signature, p_user_id, p_user_id
    );
    
    SELECT LAST_INSERT_ID() AS order_id;
END$$

-- Procedimiento para eliminar lógicamente un usuario
CREATE PROCEDURE `DeleteUser`(IN `p_user_id` INT)
BEGIN
    UPDATE users SET is_deleted = 1, deleted_at = NOW(), email = CONCAT(email, '_deleted_', p_user_id) WHERE id = p_user_id;
    UPDATE orders SET user_id = 1 WHERE user_id = p_user_id; -- Re-asigna pedidos a un usuario genérico/eliminado
END$$

-- Triggers de Auditoría
CREATE TRIGGER `before_product_update` BEFORE UPDATE ON `products` FOR EACH ROW
BEGIN
    IF @current_user_id IS NOT NULL THEN
        INSERT INTO audit_log (user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'UPDATE', 'PRODUCT', OLD.id, JSON_OBJECT(
            'old_name', OLD.name, 'new_name', NEW.name,
            'old_price', OLD.price, 'new_price', NEW.price,
            'old_stock', OLD.stock, 'new_stock', NEW.stock,
            'old_status', OLD.status, 'new_status', NEW.status
        ));
    END IF;
END$$

CREATE TRIGGER `after_product_delete_logical` AFTER UPDATE ON `products` FOR EACH ROW
BEGIN
    IF OLD.is_deleted = 0 AND NEW.is_deleted = 1 AND @current_user_id IS NOT NULL THEN
        INSERT INTO audit_log (user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'DELETE', 'PRODUCT', OLD.id, JSON_OBJECT('name', OLD.name));
    END IF;
END$$

CREATE TRIGGER `before_user_update` BEFORE UPDATE ON `users` FOR EACH ROW
BEGIN
    IF @current_user_id IS NOT NULL THEN
        INSERT INTO audit_log (user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'UPDATE', 'USER', OLD.id, JSON_OBJECT('email', OLD.email));
    END IF;
END$$

CREATE TRIGGER `after_user_delete_logical` AFTER UPDATE ON `users` FOR EACH ROW
BEGIN
    IF OLD.is_deleted = 0 AND NEW.is_deleted = 1 AND @current_user_id IS NOT NULL THEN
        INSERT INTO audit_log (user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'DELETE', 'USER', OLD.id, JSON_OBJECT('email', OLD.email));
    END IF;
END$$

CREATE TRIGGER `before_order_update` BEFORE UPDATE ON `orders` FOR EACH ROW
BEGIN
    IF OLD.status <> NEW.status AND @current_user_id IS NOT NULL THEN
        INSERT INTO audit_log (user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'STATUS_CHANGE', 'ORDER', OLD.id, JSON_OBJECT(
            'old_status', OLD.status,
            'new_status', NEW.status
        ));
    END IF;
END$$

DELIMITER ;
