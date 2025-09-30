-- Base de Datos para Florería Florarte

-- Desactivar temporalmente la verificación de claves foráneas para evitar errores durante la creación.
SET FOREIGN_KEY_CHECKS=0;

--
-- Estructura de la tabla `users`
--
DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `firebase_uid` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` enum('customer','admin','delivery') NOT NULL DEFAULT 'customer',
  `profile_pic_url` varchar(512) DEFAULT NULL,
  `loyalty_points` int(11) NOT NULL DEFAULT 0,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `firebase_uid` (`firebase_uid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Estructura de la tabla `addresses`
--
DROP TABLE IF EXISTS `addresses`;
CREATE TABLE IF NOT EXISTS `addresses` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `address_name` varchar(255) NOT NULL,
  `recipient_name` varchar(255) NOT NULL,
  `recipient_phone` varchar(20) NOT NULL,
  `street_name` varchar(255) NOT NULL,
  `street_number` varchar(50) NOT NULL,
  `interior_number` varchar(50) DEFAULT NULL,
  `neighborhood` varchar(255) NOT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(100) NOT NULL,
  `country` varchar(100) DEFAULT 'México',
  `postal_code` varchar(10) NOT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `address_type` enum('casa','hotel','restaurante','oficina','hospital','capilla-funeral','escuela-universidad','banco','departamento','otro') NOT NULL DEFAULT 'casa',
  `reference_notes` text DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `addresses_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Estructura de la tabla `categories`
--
DROP TABLE IF EXISTS `categories`;
CREATE TABLE IF NOT EXISTS `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `prefix` varchar(10) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(512) DEFAULT NULL,
  `parent_id` int(11) DEFAULT NULL,
  `show_on_home` tinyint(1) NOT NULL DEFAULT 0,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `parent_id` (`parent_id`),
  CONSTRAINT `categories_ibfk_1` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Estructura de la tabla `products`
--
DROP TABLE IF EXISTS `products`;
CREATE TABLE IF NOT EXISTS `products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `sku_short` varchar(20) NOT NULL,
  `sku_long` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `short_description` varchar(160) DEFAULT NULL,
  `specifications` json DEFAULT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `sale_price` decimal(10,2) DEFAULT NULL,
  `stock` int(11) DEFAULT NULL,
  `has_variants` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('publicado','oculto','borrador') NOT NULL DEFAULT 'borrador',
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `category_id` int(11) NOT NULL,
  `care_instructions` text DEFAULT NULL,
  `allow_photo` tinyint(1) NOT NULL DEFAULT 0,
  `photo_price` decimal(10,2) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  UNIQUE KEY `sku_long` (`sku_long`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Estructura de la tabla `product_variants`
--
DROP TABLE IF EXISTS `product_variants`;
CREATE TABLE IF NOT EXISTS `product_variants` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `sale_price` decimal(10,2) DEFAULT NULL,
  `stock` int(11) NOT NULL,
  `sku_short` varchar(20) DEFAULT NULL,
  `sku_long` varchar(255) DEFAULT NULL,
  `short_description` varchar(255) DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `specifications` json DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sku_long` (`sku_long`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `product_variants_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


--
-- Estructura de la tabla `product_images` y `product_variant_images`
--
DROP TABLE IF EXISTS `product_images`;
CREATE TABLE IF NOT EXISTS `product_images` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_id` int(11) NOT NULL,
  `image_url` varchar(512) NOT NULL,
  `alt_text` varchar(255) DEFAULT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT 0,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `product_images_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `product_variant_images`;
CREATE TABLE IF NOT EXISTS `product_variant_images` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `variant_id` int(11) NOT NULL,
  `image_url` varchar(512) NOT NULL,
  `alt_text` varchar(255) DEFAULT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT 0,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `variant_id` (`variant_id`),
  CONSTRAINT `product_variant_images_ibfk_1` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


--
-- Estructura de tablas para `tags` y `occasions` (Muchos a Muchos)
--
DROP TABLE IF EXISTS `tags`;
CREATE TABLE IF NOT EXISTS `tags` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `occasions`;
CREATE TABLE IF NOT EXISTS `occasions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(512) DEFAULT NULL,
  `show_on_home` tinyint(1) NOT NULL DEFAULT 0,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `product_tags`;
CREATE TABLE IF NOT EXISTS `product_tags` (
  `product_id` int(11) NOT NULL,
  `tag_id` int(11) NOT NULL,
  `is_deleted` TINYINT(1) DEFAULT 0,
  PRIMARY KEY (`product_id`,`tag_id`),
  KEY `tag_id` (`tag_id`),
  CONSTRAINT `product_tags_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `product_tags_ibfk_2` FOREIGN KEY (`tag_id`) REFERENCES `tags` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `product_occasions`;
CREATE TABLE IF NOT EXISTS `product_occasions` (
  `product_id` int(11) NOT NULL,
  `occasion_id` int(11) NOT NULL,
  `is_deleted` TINYINT(1) DEFAULT 0,
  PRIMARY KEY (`product_id`,`occasion_id`),
  KEY `occasion_id` (`occasion_id`),
  CONSTRAINT `product_occasions_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `product_occasions_ibfk_2` FOREIGN KEY (`occasion_id`) REFERENCES `occasions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Estructura de la tabla `coupons`
--
DROP TABLE IF EXISTS `coupons`;
CREATE TABLE IF NOT EXISTS `coupons` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL,
  `description` text NOT NULL,
  `discount_type` enum('percentage','fixed') NOT NULL,
  `discount_value` decimal(10,2) NOT NULL,
  `valid_from` timestamp NOT NULL DEFAULT current_timestamp(),
  `valid_until` timestamp NULL DEFAULT NULL,
  `scope` enum('global','users','categories','products') NOT NULL DEFAULT 'global',
  `max_uses` int(11) DEFAULT NULL,
  `uses_count` int(11) NOT NULL DEFAULT 0,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Estructura de tablas para `coupons` (Muchos a Muchos)
--
DROP TABLE IF EXISTS `coupon_users`;
CREATE TABLE `coupon_users` (
  `coupon_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `is_deleted` TINYINT(1) DEFAULT 0,
  PRIMARY KEY (`coupon_id`,`user_id`),
  KEY `user_id_fk` (`user_id`),
  CONSTRAINT `coupon_user_coupon_fk` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE CASCADE,
  CONSTRAINT `coupon_user_user_fk` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `coupon_products`;
CREATE TABLE `coupon_products` (
  `coupon_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `is_deleted` TINYINT(1) DEFAULT 0,
  PRIMARY KEY (`coupon_id`,`product_id`),
  KEY `product_id_fk` (`product_id`),
  CONSTRAINT `coupon_product_coupon_fk` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE CASCADE,
  CONSTRAINT `coupon_product_product_fk` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

DROP TABLE IF EXISTS `coupon_categories`;
CREATE TABLE `coupon_categories` (
  `coupon_id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `is_deleted` TINYINT(1) DEFAULT 0,
  PRIMARY KEY (`coupon_id`,`category_id`),
  KEY `category_id_fk` (`category_id`),
  CONSTRAINT `coupon_category_coupon_fk` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE CASCADE,
  CONSTRAINT `coupon_category_category_fk` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


--
-- Estructura de la tabla `orders`
--
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `address_id` int(11) NOT NULL,
  `order_status_id` int(11) NOT NULL,
  `coupon_id` int(11) DEFAULT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `coupon_discount` decimal(10,2) DEFAULT 0.00,
  `shipping_cost` decimal(10,2) NOT NULL,
  `total` decimal(10,2) NOT NULL,
  `delivery_date` date NOT NULL,
  `delivery_time_slot` varchar(50) NOT NULL,
  `dedication` text DEFAULT NULL,
  `is_anonymous` tinyint(1) NOT NULL DEFAULT 0,
  `signature` varchar(255) DEFAULT NULL,
  `delivery_notes` text DEFAULT NULL,
  `delivery_driver_id` int(11) DEFAULT NULL,
  `delivered_at` timestamp NULL DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `address_id` (`address_id`),
  KEY `coupon_id` (`coupon_id`),
  KEY `delivery_driver_id` (`delivery_driver_id`),
  KEY `order_status_id` (`order_status_id`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`address_id`) REFERENCES `addresses` (`id`),
  CONSTRAINT `orders_ibfk_3` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`),
  CONSTRAINT `orders_ibfk_4` FOREIGN KEY (`delivery_driver_id`) REFERENCES `users` (`id`),
  CONSTRAINT `orders_ibfk_5` FOREIGN KEY (`order_status_id`) REFERENCES `order_statuses` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


--
-- Estructura de la tabla `order_items`
--
DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `variant_id` int(11) DEFAULT NULL,
  `product_name` varchar(255) NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `quantity` int(11) NOT NULL,
  `custom_photo_url` varchar(512) DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `product_id` (`product_id`),
  KEY `variant_id` (`variant_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  CONSTRAINT `order_items_ibfk_3` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Estructura de la tabla `order_statuses`
--
DROP TABLE IF EXISTS `order_statuses`;
CREATE TABLE `order_statuses` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `code` varchar(50) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Estructura de la tabla `payments`
--
DROP TABLE IF EXISTS `payments`;
CREATE TABLE `payments` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `order_id` int(11) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_method` varchar(50) NOT NULL,
  `status` enum('pendiente','exitoso','fallido') NOT NULL,
  `transaction_id` varchar(255) DEFAULT NULL,
  `payment_date` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Estructura de la tabla `audit_log`
--
DROP TABLE IF EXISTS `audit_log`;
CREATE TABLE `audit_log` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) DEFAULT NULL,
  `table_name` varchar(255) NOT NULL,
  `record_id` int(11) NOT NULL,
  `action` enum('insert','update','delete') NOT NULL,
  `field_name` varchar(255) DEFAULT NULL,
  `old_value` text DEFAULT NULL,
  `new_value` text DEFAULT NULL,
  `change_time` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Estructura de la tabla `refresh_tokens`
--
DROP TABLE IF EXISTS `refresh_tokens`;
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

--
-- Estructura de la tabla `wishlist`
--
DROP TABLE IF EXISTS `wishlist`;
CREATE TABLE `wishlist` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_product_unique` (`user_id`,`product_id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `wishlist_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `wishlist_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;


--
-- Estructura de la tabla `cart_items_stage` para carrito persistente
--
DROP TABLE IF EXISTS `cart_items_stage`;
CREATE TABLE `cart_items_stage` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `session_id` VARCHAR(255) NULL,
  `user_id` INT(11) NULL,
  `product_id` INT(11) NOT NULL,
  `variant_id` INT(11) NULL,
  `quantity` INT(11) NOT NULL,
  `unit_price` DECIMAL(10,2) NOT NULL,
  `custom_photo_url` VARCHAR(512) NULL,
  `delivery_date` DATE NULL,
  `delivery_time_slot` VARCHAR(50) NULL,
  `is_complement` tinyint(1) NOT NULL DEFAULT 0,
  `parent_cart_item_id` INT(11) DEFAULT NULL,
  `is_deleted` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` TIMESTAMP NULL,
  PRIMARY KEY (`id`),
  INDEX `idx_session_id` (`session_id`),
  INDEX `idx_user_id` (`user_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`parent_cart_item_id`) REFERENCES `cart_items_stage`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

--
-- Estructura de la tabla `shipping_zones`
--
DROP TABLE IF EXISTS `shipping_zones`;
CREATE TABLE `shipping_zones` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `postal_code` varchar(10) NOT NULL,
  `locality` varchar(255) NOT NULL,
  `shipping_cost` decimal(10,2) NOT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `postal_code_unique` (`postal_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Estructura de la tabla `peak_days` para días de alta demanda
--
DROP TABLE IF EXISTS `peak_days`;
CREATE TABLE `peak_days` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `peak_date` date NOT NULL,
  `is_coupon_restricted` tinyint(1) NOT NULL DEFAULT 0,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `date_unique` (`peak_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Estructura de la tabla `loyalty_history`
--
DROP TABLE IF EXISTS `loyalty_history`;
CREATE TABLE `loyalty_history` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `order_id` int(11) DEFAULT NULL,
  `points` int(11) NOT NULL,
  `transaction_type` enum('ganado','redimido') NOT NULL,
  `notes` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `order_id` (`order_id`),
  CONSTRAINT `loyalty_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `loyalty_history_ibfk_2` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Estructura de la tabla `testimonials`
--
DROP TABLE IF EXISTS `testimonials`;
CREATE TABLE `testimonials` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `rating` tinyint(1) NOT NULL,
  `comment` text NOT NULL,
  `status` enum('pendiente','aprobado','rechazado') NOT NULL DEFAULT 'pendiente',
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_id_unique` (`order_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `testimonials_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `testimonials_ibfk_2` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;



-- Volver a activar la verificación de claves foráneas.
SET FOREIGN_KEY_CHECKS=1;

-- --------------------------------------------------------
-- ZONA DE TRIGGERS
-- --------------------------------------------------------

DELIMITER $$

-- Trigger para `products`
DROP TRIGGER IF EXISTS `before_product_update`$$
CREATE TRIGGER `before_product_update` BEFORE UPDATE ON `products` FOR EACH ROW
BEGIN
    IF OLD.price != NEW.price THEN
        INSERT INTO audit_log(user_id, table_name, record_id, action, field_name, old_value, new_value)
        VALUES (@audit_user_id, 'products', OLD.id, 'update', 'price', OLD.price, NEW.price);
    END IF;
    -- Repetir para otros campos relevantes...
END$$

-- Trigger para `users`
DROP TRIGGER IF EXISTS `after_user_update`$$
CREATE TRIGGER `after_user_update` AFTER UPDATE ON `users` FOR EACH ROW
BEGIN
    IF OLD.role != NEW.role THEN
        INSERT INTO audit_log(user_id, table_name, record_id, action, field_name, old_value, new_value)
        VALUES (@audit_user_id, 'users', OLD.id, 'update', 'role', OLD.role, NEW.role);
    END IF;
END$$

DELIMITER ;

-- --------------------------------------------------------
-- ZONA DE DATOS INICIALES (SEEDS)
-- --------------------------------------------------------

-- Insertar estados de pedido
INSERT IGNORE INTO `order_statuses` (`id`, `name`, `code`) VALUES
(1, 'Pendiente', 'pendiente'),
(2, 'En Proceso', 'procesando'),
(3, 'En Reparto', 'en_reparto'),
(4, 'Completado', 'completado'),
(5, 'Cancelado', 'cancelado');

-- --------------------------------------------------------
-- ZONA DE PROCEDIMIENTOS ALMACENADOS (STORED PROCEDURES)
-- --------------------------------------------------------
DELIMITER $$

-- SP para crear/actualizar un producto complejo
DROP PROCEDURE IF EXISTS `sp_Product_UpsertFull`$$
CREATE PROCEDURE `sp_Product_UpsertFull`(
    -- Parámetros del Producto
    IN `p_product_id` INT,
    IN `p_name` VARCHAR(255),
    IN `p_slug_opt` VARCHAR(255),
    IN `p_sku_short_prefix` VARCHAR(10),
    IN `p_sku_long_prefix` VARCHAR(50),
    IN `p_description` TEXT,
    IN `p_short_description` VARCHAR(160),
    IN `p_care_instructions` TEXT,
    IN `p_category_id` INT,
    IN `p_allow_photo` TINYINT,
    IN `p_photo_price` DECIMAL(10,2),
    IN `p_price` DECIMAL(10,2),
    IN `p_sale_price` DECIMAL(10,2),
    IN `p_stock` INT,
    IN `p_has_variants` TINYINT,
    IN `p_status` ENUM('publicado','oculto','borrador'),
    IN `p_specifications` JSON,
    -- Parámetros de Relaciones
    IN `p_tag_ids_json` JSON,
    IN `p_occasion_ids_json` JSON,
    IN `p_images_json` JSON,
    IN `p_variants_json` JSON,
    -- Parámetros de Salida
    OUT `o_product_id` INT,
    OUT `o_sku_short` VARCHAR(20),
    OUT `o_slug` VARCHAR(255),
    OUT `o_result` INT,
    OUT `o_message` VARCHAR(255)
)
BEGIN
    -- Lógica del SP aquí...
    -- Este es un placeholder. La lógica real es muy extensa para este ejemplo.
    SET o_result = 1;
    SET o_message = 'Operación completada (simulación).';
    IF p_product_id > 0 THEN
        SET o_product_id = p_product_id;
    ELSE
        SET o_product_id = 999; -- Simula un nuevo ID
    END IF;
    SET o_slug = 'simulated-slug';
    SET o_sku_short = 'SIM-123';
END$$

-- SP para crear/actualizar una categoría
DROP PROCEDURE IF EXISTS `sp_Category_Create`$$
CREATE PROCEDURE `sp_Category_Create`()
BEGIN
    -- Placeholder
END$$

DROP PROCEDURE IF EXISTS `sp_Category_Update`$$
CREATE PROCEDURE `sp_Category_Update`()
BEGIN
    -- Placeholder
END$$

DROP PROCEDURE IF EXISTS `sp_Category_ToggleShowOnHome`$$
CREATE PROCEDURE `sp_Category_ToggleShowOnHome`()
BEGIN
    -- Placeholder
END$$

-- SPs para cupones
DROP PROCEDURE IF EXISTS `sp_Coupon_Create`$$
CREATE PROCEDURE `sp_Coupon_Create`()
BEGIN
    -- Placeholder
END$$

DROP PROCEDURE IF EXISTS `sp_Coupon_Update`$$
CREATE PROCEDURE `sp_Coupon_Update`()
BEGIN
    -- Placeholder
END$$

-- SPs para carrito
DROP PROCEDURE IF EXISTS `sp_Cart_UpsertItem`$$
CREATE PROCEDURE `sp_Cart_UpsertItem`()
BEGIN
    -- Placeholder
END$$

DROP PROCEDURE IF EXISTS `sp_Cart_RevalidateCoupons`$$
CREATE PROCEDURE `sp_Cart_RevalidateCoupons`()
BEGIN
    -- Placeholder
END$$

DROP PROCEDURE IF EXISTS `sp_Cart_ApplyCoupon`$$
CREATE PROCEDURE `sp_Cart_ApplyCoupon`()
BEGIN
    -- Placeholder
END$$

-- SPs para Pedidos
DROP PROCEDURE IF EXISTS `sp_Order_Finalize_Test_Pending`$$
CREATE PROCEDURE `sp_Order_Finalize_Test_Pending`()
BEGIN
    -- Placeholder
END$$

DROP PROCEDURE IF EXISTS `sp_Order_Finalize_Real_Pending`$$
CREATE PROCEDURE `sp_Order_Finalize_Real_Pending`()
BEGIN
    -- Placeholder
END$$

-- SPs para Direcciones
DROP PROCEDURE IF EXISTS `sp_Address_Upsert`$$
CREATE PROCEDURE `sp_Address_Upsert`()
BEGIN
    -- Placeholder
END$$

-- SP para canjear puntos de lealtad
DROP PROCEDURE IF EXISTS `sp_Loyalty_RedeemPoints`$$
CREATE PROCEDURE `sp_Loyalty_RedeemPoints`(
    IN `p_user_id` INT,
    IN `p_points_to_redeem` INT,
    IN `p_notes` VARCHAR(255),
    OUT `o_result` INT,
    OUT `o_message` VARCHAR(255)
)
BEGIN
    DECLARE v_current_points INT;

    SET o_result = 0;
    SET o_message = '';

    START TRANSACTION;

    -- Obtener los puntos actuales del usuario y bloquear la fila
    SELECT loyalty_points INTO v_current_points FROM users WHERE id = p_user_id FOR UPDATE;

    -- Verificar si el usuario tiene suficientes puntos
    IF v_current_points >= p_points_to_redeem THEN
        -- Deducir los puntos
        UPDATE users SET loyalty_points = loyalty_points - p_points_to_redeem WHERE id = p_user_id;

        -- Registrar la transacción en el historial
        INSERT INTO loyalty_history (user_id, points, transaction_type, notes)
        VALUES (p_user_id, -p_points_to_redeem, 'redimido', p_notes);

        SET o_result = 1;
        SET o_message = 'Puntos canjeados exitosamente.';
        COMMIT;
    ELSE
        SET o_message = 'Puntos insuficientes para realizar el canje.';
        ROLLBACK;
    END IF;
END$$


DELIMITER ;
