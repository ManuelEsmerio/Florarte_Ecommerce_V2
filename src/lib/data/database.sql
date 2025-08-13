-- FLoreria Florarte - Esquema de Base de Datos Completo
-- Versión: 1.1
-- Fecha: 26 de Julio de 2024

-- --- Configuración Inicial ---
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- --- Tabla de Usuarios ---
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `firebase_uid` varchar(255) DEFAULT NULL,
  `first_name` varchar(100) NOT NULL,
  `last_name` varchar(100) DEFAULT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` enum('customer','admin','delivery') NOT NULL DEFAULT 'customer',
  `profile_pic_url` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `firebase_uid` (`firebase_uid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Tabla de Categorías de Productos ---
CREATE TABLE `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `prefix` varchar(5) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  UNIQUE KEY `prefix` (`prefix`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Tabla de Productos ---
CREATE TABLE `products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `code` varchar(20) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL,
  `sale_price` decimal(10,2) DEFAULT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `category_id` int(11) NOT NULL,
  `status` enum('publicado','oculto','borrador') NOT NULL DEFAULT 'borrador',
  `dimensions` varchar(100) DEFAULT NULL,
  `includes` text DEFAULT NULL,
  `care` text DEFAULT NULL,
  `color_description` varchar(255) DEFAULT NULL,
  `quantity_description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_by` int(11) DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `deleted_by` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  UNIQUE KEY `code` (`code`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
  CONSTRAINT `products_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `products_ibfk_3` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `products_ibfk_4` FOREIGN KEY (`deleted_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Tabla de Imágenes de Productos (Relación Uno a Muchos) ---
CREATE TABLE `product_images` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_id` int(11) NOT NULL,
  `image_url` varchar(255) NOT NULL,
  `alt_text` varchar(255) DEFAULT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `product_images_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Tabla de Etiquetas ---
CREATE TABLE `tags` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Tabla de Unión Productos-Etiquetas (Relación Muchos a Muchos) ---
CREATE TABLE `product_tags` (
  `product_id` int(11) NOT NULL,
  `tag_id` int(11) NOT NULL,
  PRIMARY KEY (`product_id`,`tag_id`),
  KEY `tag_id` (`tag_id`),
  CONSTRAINT `product_tags_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `product_tags_ibfk_2` FOREIGN KEY (`tag_id`) REFERENCES `tags` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Tabla de Direcciones de Usuario ---
CREATE TABLE `addresses` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL COMMENT 'Alias de la dirección, ej: "Casa", "Oficina"',
  `recipient_name` varchar(255) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `street_name` varchar(255) NOT NULL,
  `street_number` varchar(50) NOT NULL,
  `interior_number` varchar(50) DEFAULT NULL,
  `neighborhood` varchar(100) NOT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(100) NOT NULL,
  `postal_code` varchar(10) NOT NULL,
  `address_type` enum('casa','hotel','restaurante','oficina','hospital','capilla-funeral','escuela-universidad','banco','departamento','otro') NOT NULL,
  `reference_notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `addresses_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Tabla de Zonas de Envío y Costos ---
CREATE TABLE `shipping_zones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `postal_code` varchar(10) NOT NULL,
  `locality` varchar(255) NOT NULL,
  `shipping_cost` decimal(10,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `postal_code` (`postal_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Tabla de Cupones de Descuento ---
CREATE TABLE `coupons` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL,
  `description` text DEFAULT NULL,
  `discount_type` enum('percentage','fixed') NOT NULL,
  `discount_value` decimal(10,2) NOT NULL,
  `valid_from` timestamp NOT NULL DEFAULT current_timestamp(),
  `valid_until` timestamp NOT NULL,
  `max_uses` int(11) DEFAULT NULL COMMENT 'NULL para ilimitado',
  `uses_count` int(11) NOT NULL DEFAULT 0,
  `scope` enum('global','specific') NOT NULL DEFAULT 'global',
  `user_id` int(11) DEFAULT NULL COMMENT 'Para cupones de cliente específico',
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_by` int(11) DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `deleted_by` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `coupons_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Tabla de Órdenes de Compra ---
CREATE TABLE `orders` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `address_id` int(11) NOT NULL,
  `coupon_id` int(11) DEFAULT NULL,
  `status` enum('pending','processing','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
  `subtotal` decimal(10,2) NOT NULL,
  `discount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `shipping_cost` decimal(10,2) NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `delivery_date` date NOT NULL,
  `delivery_time_slot` varchar(100) NOT NULL,
  `dedication` text DEFAULT NULL,
  `is_anonymous` tinyint(1) NOT NULL DEFAULT 0,
  `signature` varchar(255) DEFAULT NULL,
  `delivery_driver_id` INT NULL,
  `delivery_notes` TEXT NULL,
  `delivered_at` TIMESTAMP NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `address_id` (`address_id`),
  KEY `coupon_id` (`coupon_id`),
  KEY `delivery_driver_id` (`delivery_driver_id`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`address_id`) REFERENCES `addresses` (`id`),
  CONSTRAINT `orders_ibfk_3` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`),
  CONSTRAINT `orders_ibfk_4` FOREIGN KEY (`delivery_driver_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Tabla de Detalles de la Orden ---
CREATE TABLE `order_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Tabla de Pagos ---
CREATE TABLE `payments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_id` int(11) NOT NULL,
  `provider` varchar(50) NOT NULL COMMENT 'ej: stripe, paypal, etc.',
  `transaction_id` varchar(255) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `status` enum('pending','completed','failed') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  UNIQUE KEY `transaction_id` (`transaction_id`),
  CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Tabla de Reembolsos ---
CREATE TABLE `refunds` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_id` int(11) NOT NULL,
  `payment_id` int(11) NOT NULL,
  `provider` varchar(50) NOT NULL,
  `provider_refund_id` varchar(255) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `reason` text DEFAULT NULL,
  `status` enum('pending','completed','failed') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `payment_id` (`payment_id`),
  CONSTRAINT `refunds_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`),
  CONSTRAINT `refunds_ibfk_2` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- --- Tabla de Lista de Deseos (Wishlist) ---
CREATE TABLE `wishlist` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_product_unique` (`user_id`,`product_id`),
  KEY `user_id` (`user_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `wishlist_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `wishlist_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Tabla de Testimonios ---
CREATE TABLE `testimonials` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `order_id` int(11) DEFAULT NULL,
  `rating` tinyint(1) NOT NULL CHECK (`rating` >= 1 and `rating` <= 5),
  `comment` text DEFAULT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_id` (`order_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `testimonials_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `testimonials_ibfk_2` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Tabla de Auditoría ---
CREATE TABLE `audit_log` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `action_type` varchar(50) NOT NULL COMMENT 'CREATE, UPDATE, DELETE, LOGIN_SUCCESS',
  `entity_type` varchar(50) NOT NULL COMMENT 'PRODUCT, USER, ORDER, etc.',
  `entity_id` varchar(255) DEFAULT NULL,
  `details` json DEFAULT NULL COMMENT 'Almacena los cambios, ej: {"field": "status", "old": "pending", "new": "processing"}',
  `timestamp` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- --- Tabla para Tokens de Refresco ---
CREATE TABLE `refresh_tokens` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `token` varchar(255) NOT NULL,
  `expires_at` timestamp NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `token` (`token`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `refresh_tokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


-- --- Tabla para Tokens de Reseteo de Contraseña ---
CREATE TABLE `password_reset_tokens` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `token` varchar(255) NOT NULL,
  `expires_at` timestamp NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `token` (`token`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `password_reset_tokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --- Disparadores de Auditoría (Triggers) ---
DELIMITER $$

-- Auditoría de Creación de Usuario
CREATE TRIGGER `after_user_insert` AFTER INSERT ON `users`
FOR EACH ROW
BEGIN
    INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
    VALUES (@current_user_id, 'CREATE', 'USER', NEW.id, JSON_OBJECT('email', NEW.email, 'role', NEW.role));
END$$

-- Auditoría de Actualización de Usuario
CREATE TRIGGER `before_user_update` BEFORE UPDATE ON `users`
FOR EACH ROW
BEGIN
    DECLARE changes JSON;
    SET changes = JSON_OBJECT();
    
    IF OLD.first_name != NEW.first_name THEN
        SET changes = JSON_INSERT(changes, '$.first_name', JSON_OBJECT('old', OLD.first_name, 'new', NEW.first_name));
    END IF;
    IF OLD.last_name != NEW.last_name THEN
        SET changes = JSON_INSERT(changes, '$.last_name', JSON_OBJECT('old', OLD.last_name, 'new', NEW.last_name));
    END IF;
    IF OLD.email != NEW.email THEN
        SET changes = JSON_INSERT(changes, '$.email', JSON_OBJECT('old', OLD.email, 'new', NEW.email));
    END IF;
    IF OLD.role != NEW.role THEN
        SET changes = JSON_INSERT(changes, '$.role', JSON_OBJECT('old', OLD.role, 'new', NEW.role));
    END IF;
    IF OLD.is_deleted != NEW.is_deleted THEN
        SET changes = JSON_INSERT(changes, '$.is_deleted', JSON_OBJECT('old', OLD.is_deleted, 'new', NEW.is_deleted));
    END IF;
    
    IF JSON_LENGTH(changes) > 0 THEN
        INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'UPDATE', 'USER', OLD.id, changes);
    END IF;
END$$

-- Auditoría de Creación de Categoría
CREATE TRIGGER `after_category_insert` AFTER INSERT ON `categories`
FOR EACH ROW
BEGIN
    INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
    VALUES (@current_user_id, 'CREATE', 'CATEGORY', NEW.id, JSON_OBJECT('name', NEW.name));
END$$

-- Auditoría de Actualización de Categoría
CREATE TRIGGER `before_category_update` BEFORE UPDATE ON `categories`
FOR EACH ROW
BEGIN
    DECLARE changes JSON;
    SET changes = JSON_OBJECT();
    
    IF OLD.name != NEW.name THEN
        SET changes = JSON_INSERT(changes, '$.name', JSON_OBJECT('old', OLD.name, 'new', NEW.name));
    END IF;
    IF OLD.description != NEW.description THEN
        SET changes = JSON_INSERT(changes, '$.description', JSON_OBJECT('old', OLD.description, 'new', NEW.description));
    END IF;
    
    IF JSON_LENGTH(changes) > 0 THEN
        INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'UPDATE', 'CATEGORY', OLD.id, changes);
    END IF;
END$$

-- Auditoría de Creación de Producto
CREATE TRIGGER `after_product_insert` AFTER INSERT ON `products`
FOR EACH ROW
BEGIN
    INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
    VALUES (@current_user_id, 'CREATE', 'PRODUCT', NEW.id, JSON_OBJECT('name', NEW.name, 'price', NEW.price, 'stock', NEW.stock));
END$$

-- Auditoría de Actualización de Producto
CREATE TRIGGER `before_product_update` BEFORE UPDATE ON `products`
FOR EACH ROW
BEGIN
    DECLARE changes JSON;
    SET changes = JSON_OBJECT();
    
    IF OLD.name != NEW.name THEN
        SET changes = JSON_INSERT(changes, '$.name', JSON_OBJECT('old', OLD.name, 'new', NEW.name));
    END IF;
    IF OLD.price != NEW.price THEN
        SET changes = JSON_INSERT(changes, '$.price', JSON_OBJECT('old', OLD.price, 'new', NEW.price));
    END IF;
    IF OLD.stock != NEW.stock THEN
        SET changes = JSON_INSERT(changes, '$.stock', JSON_OBJECT('old', OLD.stock, 'new', NEW.stock));
    END IF;
    IF OLD.status != NEW.status THEN
        SET changes = JSON_INSERT(changes, '$.status', JSON_OBJECT('old', OLD.status, 'new', NEW.status));
    END IF;
    IF OLD.is_deleted != NEW.is_deleted THEN
        SET changes = JSON_INSERT(changes, '$.is_deleted', JSON_OBJECT('old', OLD.is_deleted, 'new', NEW.is_deleted));
        SET NEW.deleted_by = @current_user_id;
    END IF;
    
    IF JSON_LENGTH(changes) > 0 THEN
        INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'UPDATE', 'PRODUCT', OLD.id, changes);
    END IF;
END$$

-- Auditoría de Creación de Orden
CREATE TRIGGER `after_order_insert` AFTER INSERT ON `orders`
FOR EACH ROW
BEGIN
    INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
    VALUES (NEW.user_id, 'CREATE', 'ORDER', NEW.id, JSON_OBJECT('total', NEW.total, 'status', NEW.status));
END$$

-- Auditoría de Actualización de Orden
CREATE TRIGGER `before_order_update` BEFORE UPDATE ON `orders`
FOR EACH ROW
BEGIN
    IF OLD.status != NEW.status THEN
        INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'UPDATE', 'ORDER', OLD.id, JSON_OBJECT('field', 'status', 'old', OLD.status, 'new', NEW.status));
    END IF;
END$$

-- Auditoría de Creación de Cupón
CREATE TRIGGER `after_coupon_insert` AFTER INSERT ON `coupons`
FOR EACH ROW
BEGIN
    INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
    VALUES (@current_user_id, 'CREATE', 'COUPON', NEW.id, JSON_OBJECT('code', NEW.code, 'value', NEW.discount_value));
END$$

-- Auditoría de Actualización de Cupón
CREATE TRIGGER `before_coupon_update` BEFORE UPDATE ON `coupons`
FOR EACH ROW
BEGIN
    DECLARE changes JSON;
    SET changes = JSON_OBJECT();

    IF OLD.code != NEW.code THEN
        SET changes = JSON_INSERT(changes, '$.code', JSON_OBJECT('old', OLD.code, 'new', NEW.code));
    END IF;
    IF OLD.discount_value != NEW.discount_value THEN
        SET changes = JSON_INSERT(changes, '$.discount_value', JSON_OBJECT('old', OLD.discount_value, 'new', NEW.discount_value));
    END IF;
    IF OLD.is_deleted != NEW.is_deleted THEN
        SET changes = JSON_INSERT(changes, '$.is_deleted', JSON_OBJECT('old', OLD.is_deleted, 'new', NEW.is_deleted));
        SET NEW.deleted_by = @current_user_id;
    END IF;
    
    IF JSON_LENGTH(changes) > 0 THEN
        INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'UPDATE', 'COUPON', OLD.id, changes);
    END IF;
END$$

-- Auditoría para otras tablas importantes...
CREATE TRIGGER `after_address_insert` AFTER INSERT ON `addresses`
FOR EACH ROW
BEGIN
    INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
    VALUES (NEW.user_id, 'CREATE', 'ADDRESS', NEW.id, JSON_OBJECT('name', NEW.name, 'postal_code', NEW.postal_code));
END$$

CREATE TRIGGER `before_address_update` BEFORE UPDATE ON `addresses`
FOR EACH ROW
BEGIN
    INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
    VALUES (NEW.user_id, 'UPDATE', 'ADDRESS', OLD.id, JSON_OBJECT('message', 'Dirección actualizada.'));
END$$

CREATE TRIGGER `after_shipping_zone_insert` AFTER INSERT ON `shipping_zones`
FOR EACH ROW
BEGIN
    INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
    VALUES (@current_user_id, 'CREATE', 'SHIPPING_ZONE', NEW.id, JSON_OBJECT('postal_code', NEW.postal_code, 'cost', NEW.shipping_cost));
END$$

CREATE TRIGGER `before_shipping_zone_update` BEFORE UPDATE ON `shipping_zones`
FOR EACH ROW
BEGIN
    DECLARE changes JSON;
    SET changes = JSON_OBJECT();
    IF OLD.shipping_cost != NEW.shipping_cost THEN
        SET changes = JSON_INSERT(changes, '$.shipping_cost', JSON_OBJECT('old', OLD.shipping_cost, 'new', NEW.shipping_cost));
        INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'UPDATE', 'SHIPPING_ZONE', OLD.id, changes);
    END IF;
END$$

CREATE TRIGGER `after_testimonial_insert` AFTER INSERT ON `testimonials`
FOR EACH ROW
BEGIN
    INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
    VALUES (NEW.user_id, 'CREATE', 'TESTIMONIAL', NEW.id, JSON_OBJECT('rating', NEW.rating));
END$$

CREATE TRIGGER `before_testimonial_update` BEFORE UPDATE ON `testimonials`
FOR EACH ROW
BEGIN
    IF OLD.status != NEW.status THEN
        INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'UPDATE', 'TESTIMONIAL', OLD.id, JSON_OBJECT('field', 'status', 'old', OLD.status, 'new', NEW.status));
    END IF;
END$$

CREATE TRIGGER `after_payment_insert` AFTER INSERT ON `payments`
FOR EACH ROW
BEGIN
    DECLARE user_id_val INT;
    SELECT user_id INTO user_id_val FROM orders WHERE id = NEW.order_id;
    INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
    VALUES (user_id_val, 'CREATE', 'PAYMENT', NEW.id, JSON_OBJECT('order_id', NEW.order_id, 'amount', NEW.amount, 'status', NEW.status));
END$$

CREATE TRIGGER `before_payment_update` BEFORE UPDATE ON `payments`
FOR EACH ROW
BEGIN
    IF OLD.status != NEW.status THEN
        INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'UPDATE', 'PAYMENT', OLD.id, JSON_OBJECT('field', 'status', 'old', OLD.status, 'new', NEW.status));
    END IF;
END$$

CREATE TRIGGER `after_refund_insert` AFTER INSERT ON `refunds`
FOR EACH ROW
BEGIN
    INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
    VALUES (@current_user_id, 'CREATE', 'REFUND', NEW.id, JSON_OBJECT('order_id', NEW.order_id, 'amount', NEW.amount));
END$$

CREATE TRIGGER `before_refund_update` BEFORE UPDATE ON `refunds`
FOR EACH ROW
BEGIN
    IF OLD.status != NEW.status THEN
        INSERT INTO audit_log(user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'UPDATE', 'REFUND', OLD.id, JSON_OBJECT('field', 'status', 'old', OLD.status, 'new', NEW.status));
    END IF;
END$$

DELIMITER ;

-- --- Procedimientos Almacenados ---
DELIMITER $$

-- Procedimiento para Crear un Producto y su slug/código
CREATE PROCEDURE `CreateProduct`(
    IN p_name VARCHAR(255),
    IN p_code VARCHAR(20),
    IN p_description TEXT,
    IN p_price DECIMAL(10,2),
    IN p_sale_price DECIMAL(10,2),
    IN p_stock INT,
    IN p_category_id INT,
    IN p_status ENUM('publicado','oculto','borrador'),
    IN p_dimensions VARCHAR(100),
    IN p_includes TEXT,
    IN p_care TEXT,
    IN p_color_description VARCHAR(255),
    IN p_created_by INT
)
BEGIN
    DECLARE v_slug VARCHAR(255);
    DECLARE v_code VARCHAR(20);
    DECLARE v_cat_prefix VARCHAR(5);
    DECLARE v_product_id INT;

    -- Generar Slug
    SET v_slug = REPLACE(LOWER(p_name), ' ', '-');
    SET v_slug = REGEXP_REPLACE(v_slug, '[^a-z0-9-]', '');
    
    -- Generar Código
    SELECT prefix INTO v_cat_prefix FROM categories WHERE id = p_category_id;
    SET v_code = CONCAT(v_cat_prefix, '-', LPAD((SELECT COUNT(*) + 1 FROM products WHERE category_id = p_category_id), 3, '0'));
    
    INSERT INTO products (name, slug, code, description, price, sale_price, stock, category_id, status, dimensions, includes, care, color_description, created_by, updated_by)
    VALUES (p_name, v_slug, v_code, p_description, p_price, p_sale_price, p_stock, p_category_id, p_status, p_dimensions, p_includes, p_care, p_color_description, p_created_by, p_created_by);

    SET v_product_id = LAST_INSERT_ID();
    SELECT v_product_id as id, v_slug as slug;
END$$

-- Procedimiento para Actualizar un Producto
CREATE PROCEDURE `UpdateProduct`(
    IN p_product_id INT,
    IN p_name VARCHAR(255),
    IN p_code VARCHAR(20),
    IN p_description TEXT,
    IN p_price DECIMAL(10,2),
    IN p_sale_price DECIMAL(10,2),
    IN p_stock INT,
    IN p_status ENUM('publicado','oculto','borrador'),
    IN p_category_id INT,
    IN p_dimensions VARCHAR(100),
    IN p_includes TEXT,
    IN p_care TEXT,
    IN p_color_description VARCHAR(255),
    IN p_quantity_description VARCHAR(255),
    IN p_updated_by INT
)
BEGIN
    DECLARE v_slug VARCHAR(255);
    SET v_slug = REPLACE(LOWER(p_name), ' ', '-');
    SET v_slug = REGEXP_REPLACE(v_slug, '[^a-z0-9-]', '');
    
    UPDATE products SET
        name = p_name,
        slug = v_slug,
        code = p_code,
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
        quantity_description = p_quantity_description,
        updated_by = p_updated_by
    WHERE id = p_product_id;
END$$


-- Procedimiento para Asignar Etiquetas a un Producto
CREATE PROCEDURE `AssignTagsToProduct`(IN p_product_id INT, IN p_tags_csv TEXT)
BEGIN
    DECLARE single_tag_name VARCHAR(255);
    DECLARE tag_id_val INT;
    DECLARE done INT DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT TRIM(SUBSTRING_INDEX(SUBSTRING_INDEX(p_tags_csv, ',', n.digit+1), ',', -1)) FROM (
       SELECT 0 AS digit UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL
       SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9
    ) n WHERE n.digit < LENGTH(p_tags_csv) - LENGTH(REPLACE(p_tags_csv, ',', '')) + 1;
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    -- Borrar etiquetas existentes
    DELETE FROM product_tags WHERE product_id = p_product_id;

    OPEN cur;
    read_loop: LOOP
        FETCH cur INTO single_tag_name;
        IF done THEN
            LEAVE read_loop;
        END IF;

        IF single_tag_name != '' THEN
            -- Buscar o crear la etiqueta
            SELECT id INTO tag_id_val FROM tags WHERE name = single_tag_name;
            IF tag_id_val IS NULL THEN
                INSERT INTO tags (name) VALUES (single_tag_name);
                SET tag_id_val = LAST_INSERT_ID();
            END IF;

            -- Insertar la relación
            INSERT INTO product_tags (product_id, tag_id) VALUES (p_product_id, tag_id_val);
        END IF;
    END LOOP;
    CLOSE cur;
END$$

-- Procedimiento para Eliminar un Usuario y sus datos asociados
CREATE PROCEDURE `DeleteUser`(IN p_user_id INT)
BEGIN
    -- Borrado lógico del usuario
    UPDATE users SET is_deleted = 1, deleted_at = NOW() WHERE id = p_user_id;
    -- Invalidar tokens de refresco
    DELETE FROM refresh_tokens WHERE user_id = p_user_id;
    -- Se podría decidir qué hacer con las órdenes, por ahora se conservan por referencia.
END$$

-- Procedimiento para Crear una Orden Completa
CREATE PROCEDURE `CreateFullOrderWithDetails`(
    IN p_user_id INT,
    IN p_address_id INT,
    IN p_coupon_id INT,
    IN p_status ENUM('pending','processing','shipped','delivered','cancelled'),
    IN p_subtotal DECIMAL(10,2),
    IN p_discount DECIMAL(10,2),
    IN p_shipping_cost DECIMAL(10,2),
    IN p_total DECIMAL(10,2),
    IN p_delivery_date DATE,
    IN p_delivery_time_slot VARCHAR(100),
    IN p_dedication TEXT,
    IN p_is_anonymous BOOLEAN,
    IN p_signature VARCHAR(255),
    IN p_items_json JSON
)
BEGIN
    DECLARE v_order_id INT;
    DECLARE i INT DEFAULT 0;
    DECLARE item JSON;

    INSERT INTO orders (user_id, address_id, coupon_id, status, subtotal, discount, shipping_cost, total, delivery_date, delivery_time_slot, dedication, is_anonymous, signature)
    VALUES (p_user_id, p_address_id, p_coupon_id, p_status, p_subtotal, p_discount, p_shipping_cost, p_total, p_delivery_date, p_delivery_time_slot, p_dedication, p_is_anonymous, p_signature);

    SET v_order_id = LAST_INSERT_ID();

    WHILE i < JSON_LENGTH(p_items_json) DO
        SET item = JSON_EXTRACT(p_items_json, CONCAT('$[', i, ']'));
        
        INSERT INTO order_items (order_id, product_id, quantity, price)
        VALUES (v_order_id, JSON_UNQUOTE(JSON_EXTRACT(item, '$.productId')), JSON_UNQUOTE(JSON_EXTRACT(item, '$.quantity')), JSON_UNQUOTE(JSON_EXTRACT(item, '$.price')));
        
        UPDATE products SET stock = stock - JSON_UNQUOTE(JSON_EXTRACT(item, '$.quantity')) WHERE id = JSON_UNQUOTE(JSON_EXTRACT(item, '$.productId'));

        SET i = i + 1;
    END WHILE;
    
    SELECT v_order_id as order_id;
END$$

-- Procedimiento para añadir a wishlist evitando duplicados
CREATE PROCEDURE `AddProductToWishlist`(IN p_user_id INT, IN p_product_id INT)
BEGIN
    IF NOT EXISTS (SELECT 1 FROM wishlist WHERE user_id = p_user_id AND product_id = p_product_id) THEN
        INSERT INTO wishlist (user_id, product_id) VALUES (p_user_id, p_product_id);
    END IF;
END$$

-- Procedimiento para remover de wishlist
CREATE PROCEDURE `RemoveProductFromWishlist`(IN p_user_id INT, IN p_product_id INT)
BEGIN
    DELETE FROM wishlist WHERE user_id = p_user_id AND product_id = p_product_id;
END$$

DELIMITER ;
COMMIT;
