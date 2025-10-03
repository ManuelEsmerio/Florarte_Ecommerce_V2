-- Active: 1721345999863@@127.0.0.1@3306@irenegar_db_florarte_app_dev
DROP PROCEDURE IF EXISTS sp_Cart_UpsertItem;

DELIMITER //

CREATE PROCEDURE sp_Cart_UpsertItem(
  IN p_mode                VARCHAR(10),      -- 'add' o 'set'
  IN p_session_id          VARCHAR(100),
  IN p_user_id             INT UNSIGNED,
  IN p_product_id          INT UNSIGNED,
  IN p_variant_id          INT UNSIGNED,
  IN p_quantity            INT,
  IN p_custom_photo_url    VARCHAR(512),
  IN p_is_complement       TINYINT(1),
  IN p_parent_cart_item_id INT UNSIGNED,
  OUT o_cart_item_id       INT UNSIGNED,
  OUT o_result             INT,
  OUT o_message            VARCHAR(255),
  OUT o_subtotal           DECIMAL(10,2)
)
BEGIN
    DECLARE v_available_stock INT;
    DECLARE v_product_price DECIMAL(10,2);
    DECLARE v_existing_cart_item_id INT UNSIGNED;
    DECLARE v_current_cart_quantity INT DEFAULT 0;

    -- Inicializar variables de salida
    SET o_cart_item_id = NULL;
    SET o_result = 0;
    SET o_message = '';
    SET o_subtotal = 0.00;
    
    START TRANSACTION;

    -- 1. Validar el producto y obtener stock/precio
    SELECT 
        IF(p_variant_id IS NOT NULL, pv.stock, p.stock),
        IF(p_variant_id IS NOT NULL, COALESCE(pv.sale_price, pv.price), COALESCE(p.sale_price, p.price))
    INTO v_available_stock, v_product_price
    FROM products p
    LEFT JOIN product_variants pv ON p.id = pv.product_id AND pv.id = p_variant_id
    WHERE p.id = p_product_id AND p.status = 'publicado' AND p.is_deleted = 0
      AND (p_variant_id IS NULL OR (pv.id IS NOT NULL AND pv.is_deleted = 0));

    -- Si no se encontró el producto o variante, o no está publicado
    IF v_available_stock IS NULL THEN
        SET o_result = -1;
        SET o_message = 'Producto no disponible o no encontrado.';
        ROLLBACK;
        LEAVE MainBlock;
    END IF;

    -- 2. Buscar si el ítem ya existe en el carrito
    SELECT id, quantity INTO v_existing_cart_item_id, v_current_cart_quantity
    FROM cart_items_stage
    WHERE 
        product_id = p_product_id
        AND (variant_id = p_variant_id OR (variant_id IS NULL AND p_variant_id IS NULL))
        AND (custom_photo_url = p_custom_photo_url OR (custom_photo_url IS NULL AND p_custom_photo_url IS NULL))
        AND (user_id = p_user_id OR (user_id IS NULL AND session_id = p_session_id))
        AND is_deleted = 0
    LIMIT 1;
    
    -- 3. Calcular la cantidad final y validar stock
    IF p_mode = 'add' THEN
        SET p_quantity = v_current_cart_quantity + p_quantity;
    END IF;

    IF v_available_stock < p_quantity THEN
        SET o_result = -2;
        SET o_message = CONCAT('Stock insuficiente. Solo quedan ', v_available_stock, ' unidades disponibles.');
        ROLLBACK;
        LEAVE MainBlock;
    END IF;

    -- 4. Lógica de UPSERT (Insertar o Actualizar)
    IF v_existing_cart_item_id IS NOT NULL THEN
        -- Ya existe, actualizamos la cantidad
        UPDATE cart_items_stage
        SET 
            quantity = p_quantity,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = v_existing_cart_item_id;
        SET o_cart_item_id = v_existing_cart_item_id;
        SET o_message = 'Cantidad actualizada en el carrito.';
    ELSE
        -- No existe, lo insertamos
        INSERT INTO cart_items_stage (
            session_id, user_id, product_id, variant_id, quantity, unit_price,
            custom_photo_url, is_complement, parent_cart_item_id
        ) VALUES (
            p_session_id, p_user_id, p_product_id, p_variant_id, p_quantity, v_product_price,
            p_custom_photo_url, p_is_complement, p_parent_cart_item_id
        );
        SET o_cart_item_id = LAST_INSERT_ID();
        SET o_message = 'Producto agregado al carrito.';
    END IF;
    
    -- 5. Recalcular y devolver el subtotal del carrito
    SELECT COALESCE(SUM(quantity * unit_price), 0)
    INTO o_subtotal
    FROM cart_items_stage
    WHERE 
      (user_id = p_user_id OR (user_id IS NULL AND session_id = p_session_id))
      AND is_deleted = 0;

    SET o_result = 1; -- Éxito
    
    COMMIT;

END //

DELIMITER ;
