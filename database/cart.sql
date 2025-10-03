-- /database/cart.sql

DELIMITER $$

-- Elimina el procedimiento si ya existe para evitar errores en la recreación.
DROP PROCEDURE IF EXISTS `sp_Cart_UpsertItem`$$

-- Creación del procedimiento almacenado.
CREATE DEFINER=`root`@`localhost` PROCEDURE `sp_Cart_UpsertItem`(
    -- PARÁMETROS DE ENTRADA (IN)
    IN p_mode VARCHAR(10),                      -- 'add' para sumar, 'set' para establecer cantidad
    IN p_session_id VARCHAR(100),               -- ID de sesión para usuarios invitados
    IN p_user_id INT UNSIGNED,                  -- ID de usuario para usuarios registrados
    IN p_product_id INT UNSIGNED,               -- ID del producto
    IN p_variant_id INT UNSIGNED,               -- ID de la variante (si aplica)
    IN p_quantity INT,                          -- Cantidad a agregar o establecer
    IN p_custom_photo_url VARCHAR(512),         -- URL de la foto personalizada
    IN p_is_complement TINYINT,                 -- 1 si es un complemento, 0 si no
    IN p_parent_cart_item_id INT UNSIGNED,      -- ID del item principal (si es complemento)
    
    -- PARÁMETROS DE SALIDA (OUT)
    OUT o_cart_item_id INT UNSIGNED,            -- ID del item del carrito (nuevo o actualizado)
    OUT o_result INT,                           -- Código de resultado: 1 = éxito, <= 0 = error
    OUT o_message VARCHAR(255),                 -- Mensaje de resultado
    OUT o_subtotal DECIMAL(10,2)                -- Subtotal actualizado del carrito
)
BEGIN
    -- Declaración de variables locales
    DECLARE v_product_price DECIMAL(10,2);
    DECLARE v_stock INT;
    DECLARE v_product_status VARCHAR(50);
    DECLARE v_existing_cart_item_id INT UNSIGNED;
    DECLARE v_new_quantity INT;

    -- Inicialización de variables de salida
    SET o_result = 0;
    SET o_message = '';
    SET o_cart_item_id = NULL;
    SET o_subtotal = 0.00;

    -- Validación 1: Determinar el precio, stock y estado (variante o producto principal)
    IF p_variant_id IS NOT NULL THEN
        -- Es una variante
        SELECT price, stock, p.status INTO v_product_price, v_stock, v_product_status
        FROM product_variants pv
        JOIN products p ON pv.product_id = p.id
        WHERE pv.id = p_variant_id AND pv.is_deleted = 0 AND p.is_deleted = 0;
    ELSE
        -- Es un producto simple
        SELECT price, stock, status INTO v_product_price, v_stock, v_product_status
        FROM products 
        WHERE id = p_product_id AND is_deleted = 0;
    END IF;

    -- Validación 2: Verificar que el producto/variante exista y esté publicado
    IF v_product_price IS NULL THEN
        SET o_result = -1;
        SET o_message = 'El producto o variante seleccionado no existe.';
        LEAVE sp_Cart_UpsertItem; -- Termina la ejecución
    END IF;

    IF v_product_status != 'publicado' THEN
        SET o_result = -2;
        SET o_message = 'Este producto no está disponible para la venta en este momento.';
        LEAVE sp_Cart_UpsertItem;
    END IF;

    -- Lógica de "Upsert": buscar si ya existe un ítem idéntico en el carrito
    SELECT id, quantity INTO v_existing_cart_item_id, v_new_quantity
    FROM cart_items_stage
    WHERE 
        (p_user_id IS NOT NULL AND user_id = p_user_id) OR (p_session_id IS NOT NULL AND session_id = p_session_id)
        AND product_id = p_product_id
        AND (variant_id = p_variant_id OR (variant_id IS NULL AND p_variant_id IS NULL))
        AND (custom_photo_url = p_custom_photo_url OR (custom_photo_url IS NULL AND p_custom_photo_url IS NULL))
        AND is_deleted = 0
    LIMIT 1;

    IF v_existing_cart_item_id IS NOT NULL THEN
        -- El ítem YA EXISTE, se procede a actualizar la cantidad
        SET o_cart_item_id = v_existing_cart_item_id;

        IF p_mode = 'add' THEN
            SET v_new_quantity = v_new_quantity + p_quantity;
        ELSE
            SET v_new_quantity = p_quantity;
        END IF;

        -- Validación de stock para la nueva cantidad
        IF v_new_quantity > v_stock THEN
            SET o_result = -10;
            SET o_message = 'No hay suficiente stock para la cantidad solicitada.';
            LEAVE sp_Cart_UpsertItem;
        END IF;

        IF v_new_quantity <= 0 THEN
            -- Si la cantidad es 0 o menos, se elimina lógicamente
            UPDATE cart_items_stage SET is_deleted = 1, deleted_at = NOW() WHERE id = v_existing_cart_item_id;
        ELSE
            -- Se actualiza la cantidad y el precio (por si ha cambiado)
            UPDATE cart_items_stage
            SET 
                quantity = v_new_quantity,
                unit_price = v_product_price,
                updated_at = NOW()
            WHERE id = v_existing_cart_item_id;
        END IF;
        
        SET o_result = 1;
        SET o_message = 'Cantidad actualizada en el carrito.';

    ELSE
        -- El ítem NO EXISTE, se procede a insertar uno nuevo
        IF p_quantity <= 0 THEN
            -- No se puede agregar un item con cantidad 0 o negativa
            SET o_result = -20;
            SET o_message = 'La cantidad debe ser mayor a cero.';
            LEAVE sp_Cart_UpsertItem;
        END IF;

        -- Validación de stock para el nuevo ítem
        IF p_quantity > v_stock THEN
            SET o_result = -11;
            SET o_message = 'No hay suficiente stock para agregar este producto.';
            LEAVE sp_Cart_UpsertItem;
        END IF;

        INSERT INTO cart_items_stage (
            session_id, user_id, product_id, variant_id, 
            quantity, unit_price, custom_photo_url,
            is_complement, parent_cart_item_id, created_at, updated_at
        ) VALUES (
            p_session_id, p_user_id, p_product_id, p_variant_id,
            p_quantity, v_product_price, p_custom_photo_url,
            p_is_complement, p_parent_cart_item_id, NOW(), NOW()
        );
        
        SET o_cart_item_id = LAST_INSERT_ID();
        SET o_result = 1;
        SET o_message = 'Producto agregado al carrito.';
    END IF;

    -- Finalmente, calcular y devolver el subtotal actualizado del carrito
    SELECT ROUND(COALESCE(SUM(quantity * unit_price), 0), 2)
    INTO o_subtotal
    FROM cart_items_stage
    WHERE 
        ((p_user_id IS NOT NULL AND user_id = p_user_id) OR (p_session_id IS NOT NULL AND session_id = p_session_id))
        AND is_deleted = 0;

END$$

DELIMITER ;
