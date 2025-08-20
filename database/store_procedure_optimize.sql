DELIMITER $$

CREATE PROCEDURE `CreateFullOrderWithDetails`(
    IN `p_user_id` INT,
    IN `p_address_id` INT,
    IN `p_coupon_id` INT,
    IN `p_status` VARCHAR(50),
    IN `p_subtotal` DECIMAL(10,2),
    IN `p_discount` DECIMAL(10,2),
    IN `p_shipping_cost` DECIMAL(10,2),
    IN `p_total` DECIMAL(10,2),
    IN `p_delivery_date` DATE,
    IN `p_delivery_time_slot` VARCHAR(50),
    IN `p_dedication` TEXT,
    IN `p_is_anonymous` TINYINT(1),
    IN `p_signature` VARCHAR(255),
    IN `p_items_json` JSON
)
BEGIN
    DECLARE `_item_index` INT DEFAULT 0;
    DECLARE `_item_count` INT;
    DECLARE `_product_id` INT;
    DECLARE `_quantity` INT;
    DECLARE `_price` DECIMAL(10,2);
    DECLARE `_current_stock` INT;
    DECLARE `_order_id` INT;

    -- Manejo de errores
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error al procesar la orden. Se realizó rollback.';
    END;

    START TRANSACTION;

    -- 1. Insertar la orden
    INSERT INTO orders (
        user_id, address_id, coupon_id, status, subtotal, discount, 
        shipping_cost, total, delivery_date, delivery_time_slot, 
        dedication, is_anonymous, signature, created_by, updated_by
    ) VALUES (
        p_user_id, p_address_id, p_coupon_id, p_status, p_subtotal, p_discount, 
        p_shipping_cost, p_total, p_delivery_date, p_delivery_time_slot, 
        p_dedication, p_is_anonymous, p_signature, p_user_id, p_user_id
    );

    SET `_order_id` = LAST_INSERT_ID();

    -- 2. Procesar items
    SET `_item_count` = JSON_LENGTH(p_items_json);

    WHILE `_item_index` < `_item_count` DO
        SET `_product_id` = JSON_UNQUOTE(JSON_EXTRACT(p_items_json, CONCAT('$[', `_item_index`, '].productId')));
        SET `_quantity` = JSON_UNQUOTE(JSON_EXTRACT(p_items_json, CONCAT('$[', `_item_index`, '].quantity')));
        SET `_price` = JSON_UNQUOTE(JSON_EXTRACT(p_items_json, CONCAT('$[', `_item_index`, '].price')));

        -- Validar stock con bloqueo
        SELECT `stock` INTO `_current_stock`
        FROM `products`
        WHERE `id` = `_product_id`
        FOR UPDATE;

        IF `_current_stock` < `_quantity` THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Stock insuficiente para uno de los productos.';
        END IF;

        -- Descontar stock
        UPDATE `products`
        SET `stock` = `stock` - `_quantity`
        WHERE `id` = `_product_id`;

        -- Cambiar estado si stock = 0
        UPDATE `products`
        SET `status` = 'oculto'
        WHERE `id` = `_product_id` AND `stock` = 0;

        -- Insertar detalle de orden
        INSERT INTO `order_items` (
            `order_id`, `product_id`, `quantity`, `price`
        ) VALUES (
            `_order_id`, `_product_id`, `_quantity`, `_price`
        );

        SET `_item_index` = `_item_index` + 1;
    END WHILE;

    COMMIT;

    SELECT `_order_id` AS order_id;
END$$

DELIMITER ;

-- Cambiamos el delimitador
DELIMITER $$

-- Opcional: elimina si existen (para poder recrearlos)
DROP PROCEDURE IF EXISTS CreateProduct $$
DROP PROCEDURE IF EXISTS UpdateProduct $$

-- -------------------------------------------------------------
-- SP 1: CreateProduct
-- Crea un nuevo producto, genera su slug y asocia etiquetas y ocasiones.
-- -------------------------------------------------------------
CREATE PROCEDURE `CreateProduct`(
    IN p_name VARCHAR(255),
    IN p_code VARCHAR(50),
    IN p_description TEXT,
    IN p_category_id INT,
    IN p_status ENUM('publicado', 'oculto', 'borrador'),
    IN p_has_variants BOOLEAN,
    IN p_price DECIMAL(10, 2),
    IN p_stock INT,
    IN p_dimensions VARCHAR(255),
    IN p_includes_description TEXT,
    IN p_care_instructions TEXT,
    IN p_tag_names TEXT,       -- Ej: "Más Vendido,Amor,Aniversario"
    IN p_occasion_names TEXT   -- Ej: "Cumpleaños,San Valentín"
)
BEGIN
    DECLARE new_product_id INT;
    DECLARE new_slug VARCHAR(255);
    DECLARE base_slug VARCHAR(255);
    DECLARE counter INT DEFAULT 0;

    -- 1) Generar slug único (sanitización básica)
    SET base_slug = REPLACE(LOWER(p_name), ' ', '-');
    SET new_slug  = base_slug;

    WHILE EXISTS (SELECT 1 FROM `products` WHERE `slug` = new_slug) DO
        SET counter = counter + 1;
        SET new_slug = CONCAT(base_slug, '-', counter);
    END WHILE;

    -- 2) Insertar producto
    INSERT INTO `products` (
        `name`, `slug`, `code`, `description`, `category_id`, `status`,
        `has_variants`, `price`, `stock`, `dimensions`, `includes_description`, `care_instructions`
    ) VALUES (
        p_name, new_slug, p_code, p_description, p_category_id, p_status,
        p_has_variants, p_price, p_stock, p_dimensions, p_includes_description, p_care_instructions
    );

    SET new_product_id = LAST_INSERT_ID();

    -- 3) Etiquetas (tags)
    IF p_tag_names IS NOT NULL AND p_tag_names <> '' THEN
        INSERT INTO `product_tags` (product_id, tag_id)
        SELECT new_product_id, t.id
        FROM `tags` t
        WHERE FIND_IN_SET(t.name, REPLACE(p_tag_names, ', ', ',')) > 0;
    END IF;

    -- 4) Ocasiones
    IF p_occasion_names IS NOT NULL AND p_occasion_names <> '' THEN
        INSERT INTO `product_occasions` (product_id, occasion_id)
        SELECT new_product_id, o.id
        FROM `occasions` o
        WHERE FIND_IN_SET(o.name, REPLACE(p_occasion_names, ', ', ',')) > 0;
    END IF;

    -- 5) Devolver ID creado
    SELECT new_product_id AS id;
END $$


-- -------------------------------------------------------------
-- SP 2: UpdateProduct
-- Actualiza un producto y reasocia etiquetas y ocasiones.
-- -------------------------------------------------------------
CREATE PROCEDURE `UpdateProduct`(
    IN p_product_id INT,
    IN p_name VARCHAR(255),
    IN p_code VARCHAR(50),
    IN p_description TEXT,
    IN p_category_id INT,
    IN p_status ENUM('publicado', 'oculto', 'borrador'),
    IN p_has_variants BOOLEAN,
    IN p_price DECIMAL(10, 2),
    IN p_stock INT,
    IN p_dimensions VARCHAR(255),
    IN p_includes_description TEXT,
    IN p_care_instructions TEXT,
    IN p_tag_names TEXT,
    IN p_occasion_names TEXT
)
BEGIN
    DECLARE new_slug VARCHAR(255);
    DECLARE base_slug VARCHAR(255);
    DECLARE counter INT DEFAULT 0;

    -- 1) Regenerar slug único (si cambia nombre)
    SET base_slug = REPLACE(LOWER(p_name), ' ', '-');
    SET new_slug  = base_slug;

    WHILE EXISTS (SELECT 1 FROM `products` WHERE `slug` = new_slug AND `id` <> p_product_id) DO
        SET counter = counter + 1;
        SET new_slug = CONCAT(base_slug, '-', counter);
    END WHILE;

    -- 2) Actualizar producto
    UPDATE `products` SET
        `name` = p_name,
        `slug` = new_slug,
        `code` = p_code,
        `description` = p_description,
        `category_id` = p_category_id,
        `status` = p_status,
        `has_variants` = p_has_variants,
        `price` = p_price,
        `stock` = p_stock,
        `dimensions` = p_dimensions,
        `includes_description` = p_includes_description,
        `care_instructions` = p_care_instructions
    WHERE `id` = p_product_id;

    -- 3) Reasignar etiquetas
    DELETE FROM `product_tags` WHERE `product_id` = p_product_id;
    IF p_tag_names IS NOT NULL AND p_tag_names <> '' THEN
        INSERT INTO `product_tags` (product_id, tag_id)
        SELECT p_product_id, t.id
        FROM `tags` t
        WHERE FIND_IN_SET(t.name, REPLACE(p_tag_names, ', ', ',')) > 0;
    END IF;

    -- 4) Reasignar ocasiones
    DELETE FROM `product_occasions` WHERE `product_id` = p_product_id;
    IF p_occasion_names IS NOT NULL AND p_occasion_names <> '' THEN
        INSERT INTO `product_occasions` (product_id, occasion_id)
        SELECT p_product_id, o.id
        FROM `occasions` o
        WHERE FIND_IN_SET(o.name, REPLACE(p_occasion_names, ', ', ',')) > 0;
    END IF;
END $$

-- Restaurar delimitador
DELIMITER ;
