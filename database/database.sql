-- -------------------------------------------------------------
-- Florería Florarte - Esquema de Base de Datos para MySQL 5.x
-- Versión: 1.0
-- -------------------------------------------------------------

-- Base de datos
CREATE DATABASE IF NOT EXISTS `florarte_db`
CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

USE `florarte_db`;

-- -------------------------------------------------------------
-- Tabla 1: Usuarios (users)
-- Almacena la información de todos los usuarios del sistema.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `firebase_uid` VARCHAR(128) NULL UNIQUE,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL, -- En producción, siempre almacenar hashes seguros (ej. bcrypt)
    `phone` VARCHAR(15) NULL,
    `role` ENUM('customer', 'admin', 'delivery') NOT NULL DEFAULT 'customer',
    `profile_pic_url` VARCHAR(512) NULL,
    `loyalty_points` INT UNSIGNED NOT NULL DEFAULT 0,
    `is_deleted` BOOLEAN NOT NULL DEFAULT FALSE,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 2: Direcciones (addresses)
-- Almacena las direcciones de envío de los usuarios.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `addresses` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NOT NULL,
    `address_name` VARCHAR(100) NOT NULL COMMENT 'Alias para la dirección, ej: "Casa", "Oficina Mamá"',
    `recipient_name` VARCHAR(255) NOT NULL,
    `recipient_phone` VARCHAR(15) NOT NULL,
    `street_name` VARCHAR(255) NOT NULL,
    `street_number` VARCHAR(50) NOT NULL,
    `interior_number` VARCHAR(50) NULL,
    `neighborhood` VARCHAR(255) NOT NULL,
    `city` VARCHAR(100) NOT NULL,
    `state` VARCHAR(100) NOT NULL,
    `postal_code` VARCHAR(10) NOT NULL,
    `address_type` ENUM('casa', 'hotel', 'restaurante', 'oficina', 'hospital', 'capilla-funeral', 'escuela-universidad', 'banco', 'departamento', 'otro') NOT NULL,
    `reference_notes` TEXT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 3: Historial de Puntos de Lealtad (loyalty_history)
-- Registra todas las transacciones de puntos de lealtad.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `loyalty_history` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NOT NULL,
    `order_id` INT UNSIGNED NULL COMMENT 'ID del pedido que generó o usó los puntos',
    `transaction_type` ENUM('earned', 'redeemed', 'expired', 'admin_adjustment') NOT NULL,
    `points` INT NOT NULL COMMENT 'Puntos ganados (positivos) o canjeados/expirados (negativos)',
    `notes` VARCHAR(255) NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `expires_at` TIMESTAMP NULL COMMENT 'Fecha de vencimiento para los puntos ganados (12 meses)',
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
    -- No se añade FK a `orders` para permitir ajustes manuales sin pedido asociado.
) ENGINE=InnoDB;


-- -------------------------------------------------------------
-- Tabla 4: Zonas de Envío (shipping_zones)
-- Define los costos de envío por código postal.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `shipping_zones` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `postal_code` VARCHAR(10) NOT NULL UNIQUE,
    `locality` VARCHAR(255) NOT NULL COMMENT 'Nombre de la colonia o localidad',
    `shipping_cost` DECIMAL(10, 2) NOT NULL DEFAULT 0.00
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 5: Días Festivos / Restricciones (peak_days)
-- Días con reglas especiales (ej. San Valentín, Día de la Madre).
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `peak_days` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `peak_date` DATE NOT NULL UNIQUE COMMENT 'Fecha central del evento (ej. YYYY-02-14)',
    `is_coupon_restricted` BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Si es TRUE, no se pueden usar cupones una semana antes/después.'
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 6: Categorías de Productos (categories)
-- Organiza los productos en categorías y subcategorías.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `categories` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `parent_id` INT UNSIGNED NULL,
    `name` VARCHAR(100) NOT NULL UNIQUE,
    `slug` VARCHAR(100) NOT NULL UNIQUE,
    `prefix` VARCHAR(5) NOT NULL UNIQUE COMMENT 'Prefijo para generar SKUs de productos',
    `description` TEXT NULL,
    `image_url` VARCHAR(512) NULL,
    FOREIGN KEY (`parent_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 7: Ocasiones (occasions)
-- Etiquetas de ocasiones para filtrar productos.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `occasions` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL UNIQUE,
    `slug` VARCHAR(100) NOT NULL UNIQUE,
    `description` TEXT NULL
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 8: Productos (products)
-- Catálogo principal de productos.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `products` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NOT NULL UNIQUE,
    `code` VARCHAR(50) NOT NULL UNIQUE COMMENT 'SKU del producto',
    `description` TEXT NULL,
    `price` DECIMAL(10, 2) NULL COMMENT 'Precio si no tiene variantes',
    `sale_price` DECIMAL(10, 2) NULL,
    `stock` INT NULL COMMENT 'Stock si no tiene variantes',
    `has_variants` BOOLEAN NOT NULL DEFAULT FALSE,
    `status` ENUM('publicado', 'oculto', 'borrador') NOT NULL DEFAULT 'borrador',
    `category_id` INT UNSIGNED NOT NULL,
    `allow_photo` BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Permite añadir foto personalizada',
    `photo_price` DECIMAL(10, 2) NULL COMMENT 'Costo extra por la foto',
    `care_instructions` TEXT NULL,
    `includes_description` TEXT NULL,
    `dimensions` VARCHAR(255) NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 9: Variantes de Producto (product_variants)
-- Almacena las variaciones de un producto (ej. tamaño).
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `product_variants` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `product_id` INT UNSIGNED NOT NULL,
    `name` VARCHAR(100) NOT NULL COMMENT 'Ej: 50 Rosas, Pequeño',
    `price` DECIMAL(10, 2) NOT NULL,
    `sale_price` DECIMAL(10, 2) NULL,
    `stock` INT NOT NULL DEFAULT 0,
    `code` VARCHAR(50) NULL UNIQUE COMMENT 'SKU específico para la variante',
    `dimensions` VARCHAR(255) NULL,
    `description` VARCHAR(512) NULL,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 10: Imágenes de Producto (product_images)
-- Almacena múltiples imágenes por producto.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `product_images` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `product_id` INT UNSIGNED NOT NULL,
    `image_url` VARCHAR(512) NOT NULL,
    `alt_text` VARCHAR(255) NULL,
    `display_order` INT NOT NULL DEFAULT 0,
    `is_primary` BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 11: Etiquetas de Producto (tags y product_tags)
-- Relación muchos a muchos para etiquetas.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `tags` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `product_tags` (
    `product_id` INT UNSIGNED NOT NULL,
    `tag_id` INT UNSIGNED NOT NULL,
    PRIMARY KEY (`product_id`, `tag_id`),
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (`tag_id`) REFERENCES `tags`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 12: Ocasiones de Producto (product_occasions)
-- Relación muchos a muchos para ocasiones.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `product_occasions` (
    `product_id` INT UNSIGNED NOT NULL,
    `occasion_id` INT UNSIGNED NOT NULL,
    PRIMARY KEY (`product_id`, `occasion_id`),
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (`occasion_id`) REFERENCES `occasions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 13: Cupones (coupons)
-- Almacena cupones de descuento y promociones.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `coupons` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `description` VARCHAR(255) NOT NULL,
    `discount_type` ENUM('percentage', 'fixed') NOT NULL,
    `discount_value` DECIMAL(10, 2) NOT NULL,
    `scope` ENUM('global', 'specific_user') NOT NULL DEFAULT 'global',
    `user_id` INT UNSIGNED NULL COMMENT 'Si es específico para un usuario',
    `max_uses` INT UNSIGNED NULL COMMENT 'Límite total de usos',
    `uses_count` INT UNSIGNED NOT NULL DEFAULT 0,
    `valid_from` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `valid_until` TIMESTAMP NOT NULL COMMENT 'Fecha de expiración del cupón (6 meses para bonos)',
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 14: Pedidos (orders)
-- Cabecera de cada pedido realizado.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `orders` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NOT NULL,
    `address_id` INT UNSIGNED NOT NULL,
    `coupon_id` INT UNSIGNED NULL,
    `status` ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'pending',
    `subtotal` DECIMAL(10, 2) NOT NULL,
    `shipping_cost` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `coupon_discount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `points_redeemed` INT UNSIGNED NOT NULL DEFAULT 0,
    `points_discount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    `total` DECIMAL(10, 2) NOT NULL,
    `delivery_date` DATE NOT NULL,
    `delivery_time_slot` VARCHAR(50) NOT NULL,
    `dedication` TEXT NULL,
    `is_anonymous` BOOLEAN NOT NULL DEFAULT FALSE,
    `signature` VARCHAR(255) NULL,
    `delivery_notes` TEXT NULL,
    `delivery_driver_id` INT UNSIGNED NULL,
    `delivered_at` TIMESTAMP NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (`address_id`) REFERENCES `addresses`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (`coupon_id`) REFERENCES `coupons`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (`delivery_driver_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 15: Líneas de Pedido (order_items)
-- Detalle de los productos en cada pedido.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `order_items` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `order_id` INT UNSIGNED NOT NULL,
    `product_id` INT UNSIGNED NOT NULL,
    `variant_id` INT UNSIGNED NULL,
    `product_name` VARCHAR(255) NOT NULL,
    `product_code` VARCHAR(50) NOT NULL,
    `quantity` INT UNSIGNED NOT NULL,
    `unit_price` DECIMAL(10, 2) NOT NULL,
    `custom_photo_url` VARCHAR(512) NULL COMMENT 'URL a la foto personalizada si aplica',
    FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    FOREIGN KEY (`variant_id`) REFERENCES `product_variants`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 16: Pagos (payments)
-- Registra las transacciones de pago para cada pedido.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `payments` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `order_id` INT UNSIGNED NOT NULL,
    `payment_method` VARCHAR(50) NOT NULL,
    `transaction_id` VARCHAR(255) NOT NULL UNIQUE,
    `amount` DECIMAL(10, 2) NOT NULL,
    `status` ENUM('pending', 'succeeded', 'failed') NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 17: Wishlist (wishlist)
-- Lista de deseos de los usuarios.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `wishlist` (
    `user_id` INT UNSIGNED NOT NULL,
    `product_id` INT UNSIGNED NOT NULL,
    `added_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`user_id`, `product_id`),
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 18: Testimonios (testimonials)
-- Reseñas de productos/pedidos de los usuarios.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `testimonials` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NOT NULL,
    `order_id` INT UNSIGNED NOT NULL,
    `rating` TINYINT UNSIGNED NOT NULL CHECK (`rating` BETWEEN 1 AND 5),
    `comment` TEXT NULL,
    `status` ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 19: Log de Auditoría (audit_log)
-- Registra cambios importantes en el sistema.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `audit_log` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NULL COMMENT 'Usuario que realizó la acción',
    `action` VARCHAR(100) NOT NULL,
    `table_name` VARCHAR(100) NOT NULL,
    `record_id` INT UNSIGNED NOT NULL,
    `old_values` TEXT NULL,
    `new_values` TEXT NULL,
    `timestamp` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Tabla 20: Tokens de Refresco (refresh_tokens)
-- Almacena los tokens de refresco para sesiones persistentes.
-- -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `refresh_tokens` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NOT NULL,
    `token` VARCHAR(512) NOT NULL UNIQUE,
    `expires_at` TIMESTAMP NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -------------------------------------------------------------
-- Índices
-- -------------------------------------------------------------
CREATE INDEX `idx_products_slug` ON `products`(`slug`);
CREATE INDEX `idx_products_category_id` ON `products`(`category_id`);
CREATE INDEX `idx_products_status` ON `products`(`status`);
CREATE INDEX `idx_orders_user_id` ON `orders`(`user_id`);
CREATE INDEX `idx_orders_status` ON `orders`(`status`);
CREATE INDEX `idx_orders_delivery_date` ON `orders`(`delivery_date`);
CREATE INDEX `idx_users_email` ON `users`(`email`);
CREATE INDEX `idx_coupons_code` ON `coupons`(`code`);

-- -------------------------------------------------------------
-- Triggers de Auditoría (Ejemplo para la tabla de productos)
-- -------------------------------------------------------------
DELIMITER $$
CREATE TRIGGER `after_product_insert`
AFTER INSERT ON `products`
FOR EACH ROW
BEGIN
    INSERT INTO `audit_log` (action, table_name, record_id, new_values)
    VALUES ('INSERT', 'products', NEW.id, JSON_OBJECT(
        'name', NEW.name, 'price', NEW.price, 'stock', NEW.stock, 'status', NEW.status
    ));
END$$

CREATE TRIGGER `after_product_update`
AFTER UPDATE ON `products`
FOR EACH ROW
BEGIN
    -- Solo registrar si hay cambios relevantes
    IF OLD.name <> NEW.name OR OLD.price <> NEW.price OR OLD.stock <> NEW.stock OR OLD.status <> NEW.status THEN
        INSERT INTO `audit_log` (action, table_name, record_id, old_values, new_values)
        VALUES ('UPDATE', 'products', NEW.id, 
        JSON_OBJECT('name', OLD.name, 'price', OLD.price, 'stock', OLD.stock, 'status', OLD.status),
        JSON_OBJECT('name', NEW.name, 'price', NEW.price, 'stock', NEW.stock, 'status', NEW.status)
        );
    END IF;
END$$
DELIMITER ;

-- -------------------------------------------------------------
-- Mapa de Trazabilidad: UI -> Base de Datos
-- -------------------------------------------------------------
--
-- FORMULARIO DE USUARIO (admin/customers/customer-form.tsx):
-- `name`: users.name
-- `email`: users.email
-- `phone`: users.phone
-- `role`: users.role
-- `password`: users.password
--
-- FORMULARIO DE PRODUCTO (admin/products/product-form.tsx):
-- `name`: products.name
-- `code`: products.code
-- `description`: products.description
-- `category_id`: products.category_id
-- `occasion_ids`: product_occasions (tabla de unión)
-- `tags`: tags, product_tags (tablas de unión)
-- `has_variants`: products.has_variants
-- `price` (sin variantes): products.price
-- `stock` (sin variantes): products.stock
-- `variants` (array): product_variants (tabla)
-- `dimensions`: products.dimensions
-- `includes`: products.includes_description
-- `care`: products.care_instructions
-- `images`: product_images (tabla)
--
-- FORMULARIO DE CHECKOUT (checkout/page.tsx):
-- `selectedAddress`: orders.address_id
-- `dedication`: orders.dedication
-- `isAnonymous`: orders.is_anonymous
-- `signature`: orders.signature
-- `couponCode`: orders.coupon_id
-- `useLoyaltyPoints`: orders.points_redeemed, orders.points_discount
-- `deliveryDate`: orders.delivery_date
-- `deliveryTime`: orders.delivery_time_slot
--
-- -------------------------------------------------------------
-- FIN DEL SCRIPT
-- -------------------------------------------------------------
