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
