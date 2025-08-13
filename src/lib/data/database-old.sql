
-- Creación de la base de datos
-- CREATE DATABASE IF NOT EXISTS florarte_db;
-- USE florarte_db;

-- Tabla de Usuarios
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    firebase_uid VARCHAR(128) UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255),
    phone VARCHAR(20),
    profile_pic_url VARCHAR(255),
    role ENUM('customer', 'admin', 'delivery') NOT NULL DEFAULT 'customer',
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- Tabla de Direcciones
CREATE TABLE addresses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    recipient_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    street_name VARCHAR(255) NOT NULL,
    street_number VARCHAR(50) NOT NULL,
    interior_number VARCHAR(50),
    neighborhood VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    country VARCHAR(50) DEFAULT 'México',
    address_type ENUM('casa', 'hotel', 'restaurante', 'oficina', 'hospital', 'capilla-funeral', 'escuela-universidad', 'banco', 'departamento', 'otro') NOT NULL DEFAULT 'casa',
    reference_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabla de Zonas de Envío
CREATE TABLE shipping_zones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    postal_code VARCHAR(10) NOT NULL UNIQUE,
    locality VARCHAR(255) NOT NULL,
    shipping_cost DECIMAL(10, 2) NOT NULL DEFAULT 0.00
);

-- Tabla de Categorías de Productos
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    prefix VARCHAR(5) NOT NULL UNIQUE,
    description TEXT,
    image_url VARCHAR(255),
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabla de Productos
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    code VARCHAR(20) NOT NULL UNIQUE,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    sale_price DECIMAL(10, 2),
    stock INT NOT NULL DEFAULT 0,
    category_id INT NOT NULL,
    status ENUM('publicado', 'oculto', 'borrador') NOT NULL DEFAULT 'borrador',
    dimensions VARCHAR(100),
    includes TEXT,
    care TEXT,
    color_description VARCHAR(255),
    quantity_description VARCHAR(255),
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at DATETIME,
    created_by INT,
    updated_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Tabla de Imágenes de Productos (Relación uno a muchos)
CREATE TABLE product_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    alt_text VARCHAR(255),
    is_primary BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Tabla de Etiquetas
CREATE TABLE tags (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- Tabla de Unión para Productos y Etiquetas (Relación muchos a muchos)
CREATE TABLE product_tags (
    product_id INT NOT NULL,
    tag_id INT NOT NULL,
    PRIMARY KEY (product_id, tag_id),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

-- Tabla de Cupones
CREATE TABLE coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    discount_type ENUM('percentage', 'fixed') NOT NULL,
    discount_value DECIMAL(10, 2) NOT NULL,
    valid_from DATETIME NOT NULL,
    valid_until DATETIME NOT NULL,
    scope ENUM('global', 'specific') NOT NULL DEFAULT 'global',
    max_uses INT,
    uses_count INT DEFAULT 0,
    user_id INT,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at DATETIME,
    created_by INT,
    updated_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Tabla de Pedidos
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    address_id INT NOT NULL,
    coupon_id INT,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'pending',
    subtotal DECIMAL(10, 2) NOT NULL,
    discount DECIMAL(10, 2) DEFAULT 0.00,
    shipping_cost DECIMAL(10, 2) DEFAULT 0.00,
    total DECIMAL(10, 2) NOT NULL,
    delivery_date DATE NOT NULL,
    delivery_time_slot VARCHAR(50) NOT NULL,
    dedication TEXT,
    is_anonymous BOOLEAN DEFAULT FALSE,
    signature VARCHAR(255),
    delivery_driver_id INT,
    delivery_notes TEXT,
    delivered_at DATETIME,
    created_by INT,
    updated_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (address_id) REFERENCES addresses(id),
    FOREIGN KEY (coupon_id) REFERENCES coupons(id),
    FOREIGN KEY (delivery_driver_id) REFERENCES users(id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (updated_by) REFERENCES users(id)
);

-- Tabla de Artículos del Pedido
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Tabla de Pagos
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    provider VARCHAR(50) NOT NULL,
    transaction_id VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'completed', 'failed') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- Tabla de Reembolsos
CREATE TABLE refunds (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    payment_id INT NOT NULL,
    provider VARCHAR(50) NOT NULL,
    provider_refund_id VARCHAR(255),
    amount DECIMAL(10, 2) NOT NULL,
    reason TEXT,
    status ENUM('pending', 'completed', 'failed') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (payment_id) REFERENCES payments(id)
);

-- Tabla de Lista de Deseos
CREATE TABLE wishlist (
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Tabla de Notificaciones de Stock
CREATE TABLE stock_notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    notified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY (user_id, product_id)
);

-- Tabla de Testimonios
CREATE TABLE testimonials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    order_id INT,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL,
    UNIQUE KEY unique_order_review (order_id)
);

-- Tabla de Tokens (para refresco de sesión, reseteo de contraseña, etc.)
CREATE TABLE refresh_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE password_reset_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabla de Auditoría
CREATE TABLE audit_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action_type VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50),
    entity_id VARCHAR(255),
    details JSON,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- === TRIGGERS PARA AUDITORÍA ===

-- Trigger para antes de actualizar un producto
DELIMITER $$
CREATE TRIGGER before_product_update
BEFORE UPDATE ON products
FOR EACH ROW
BEGIN
    DECLARE changes JSON;
    SET changes = JSON_OBJECT();
    
    IF OLD.name <> NEW.name THEN
        SET changes = JSON_SET(changes, '$.name', JSON_OBJECT('old', OLD.name, 'new', NEW.name));
    END IF;
    IF OLD.price <> NEW.price THEN
        SET changes = JSON_SET(changes, '$.price', JSON_OBJECT('old', OLD.price, 'new', NEW.price));
    END IF;
    IF OLD.status <> NEW.status THEN
        SET changes = JSON_SET(changes, '$.status', JSON_OBJECT('old', OLD.status, 'new', NEW.status));
    END IF;
    
    IF JSON_LENGTH(changes) > 0 THEN
        INSERT INTO audit_log (user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'UPDATE', 'PRODUCT', OLD.id, changes);
    END IF;
END$$
DELIMITER ;

-- Trigger para después de eliminar (lógicamente) un producto
DELIMITER $$
CREATE TRIGGER after_product_delete
AFTER UPDATE ON products
FOR EACH ROW
BEGIN
    IF OLD.is_deleted = 0 AND NEW.is_deleted = 1 THEN
        INSERT INTO audit_log (user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'DELETE', 'PRODUCT', OLD.id, JSON_OBJECT('status', 'deleted'));
    END IF;
END$$
DELIMITER ;


-- Trigger para antes de actualizar un usuario
DELIMITER $$
CREATE TRIGGER before_user_update
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    DECLARE changes JSON;
    SET changes = JSON_OBJECT();
    
    IF OLD.first_name <> NEW.first_name THEN
        SET changes = JSON_SET(changes, '$.first_name', JSON_OBJECT('old', OLD.first_name, 'new', NEW.first_name));
    END IF;
    IF OLD.last_name <> NEW.last_name THEN
        SET changes = JSON_SET(changes, '$.last_name', JSON_OBJECT('old', OLD.last_name, 'new', NEW.last_name));
    END IF;
     IF OLD.email <> NEW.email THEN
        SET changes = JSON_SET(changes, '$.email', JSON_OBJECT('old', OLD.email, 'new', NEW.email));
    END IF;
    IF OLD.role <> NEW.role THEN
        SET changes = JSON_SET(changes, '$.role', JSON_OBJECT('old', OLD.role, 'new', NEW.role));
    END IF;
    
    IF JSON_LENGTH(changes) > 0 THEN
        INSERT INTO audit_log (user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'UPDATE', 'USER', OLD.id, changes);
    END IF;
END$$
DELIMITER ;

-- Trigger para después de eliminar (lógicamente) un usuario
DELIMITER $$
CREATE TRIGGER after_user_delete
AFTER UPDATE ON users
FOR EACH ROW
BEGIN
    IF OLD.is_deleted = 0 AND NEW.is_deleted = 1 THEN
        INSERT INTO audit_log (user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'DELETE', 'USER', OLD.id, JSON_OBJECT('status', 'deleted'));
    END IF;
END$$
DELIMITER ;

-- Trigger para antes de actualizar un pedido
DELIMITER $$
CREATE TRIGGER before_order_update
BEFORE UPDATE ON orders
FOR EACH ROW
BEGIN
    DECLARE changes JSON;
    SET changes = JSON_OBJECT();
    
    IF OLD.status <> NEW.status THEN
        SET changes = JSON_SET(changes, '$.status', JSON_OBJECT('old', OLD.status, 'new', NEW.status));
    END IF;
    IF OLD.delivery_driver_id <> NEW.delivery_driver_id THEN
        SET changes = JSON_SET(changes, '$.delivery_driver_id', JSON_OBJECT('old', OLD.delivery_driver_id, 'new', NEW.delivery_driver_id));
    END IF;
    
    IF JSON_LENGTH(changes) > 0 THEN
        INSERT INTO audit_log (user_id, action_type, entity_type, entity_id, details)
        VALUES (@current_user_id, 'UPDATE', 'ORDER', OLD.id, changes);
    END IF;
END$$
DELIMITER ;

-- === PROCEDIMIENTOS ALMACENADOS ===

-- Procedimiento para crear un producto y obtener su ID y Slug
DELIMITER $$
CREATE PROCEDURE CreateProduct(
    IN p_name VARCHAR(255),
    IN p_code VARCHAR(20),
    IN p_description TEXT,
    IN p_price DECIMAL(10, 2),
    IN p_sale_price DECIMAL(10, 2),
    IN p_stock INT,
    IN p_category_id INT,
    IN p_status ENUM('publicado', 'oculto', 'borrador'),
    IN p_dimensions VARCHAR(100),
    IN p_includes TEXT,
    IN p_care TEXT,
    IN p_color_description VARCHAR(255),
    IN p_created_by INT
)
BEGIN
    DECLARE new_slug VARCHAR(255);
    DECLARE base_slug VARCHAR(255);
    DECLARE counter INT DEFAULT 0;

    -- Crear un slug base a partir del nombre
    SET base_slug = LOWER(REPLACE(p_name, ' ', '-'));
    SET base_slug = REGEXP_REPLACE(base_slug, '[^a-z0-9-]', '');
    SET new_slug = base_slug;

    -- Asegurarse de que el slug sea único
    WHILE EXISTS(SELECT 1 FROM products WHERE slug = new_slug) DO
        SET counter = counter + 1;
        SET new_slug = CONCAT(base_slug, '-', counter);
    END WHILE;
    
    -- Insertar el nuevo producto
    INSERT INTO products (name, slug, code, description, price, sale_price, stock, category_id, status, dimensions, includes, care, color_description, created_by, updated_by)
    VALUES (p_name, new_slug, p_code, p_description, p_price, p_sale_price, p_stock, p_category_id, p_status, p_dimensions, p_includes, p_care, p_color_description, p_created_by, p_created_by);

    -- Devolver el ID y el slug del nuevo producto
    SELECT LAST_INSERT_ID() as id, new_slug as slug;
END$$
DELIMITER ;


-- Procedimiento para actualizar un producto y su slug si cambia el nombre
DELIMITER $$
CREATE PROCEDURE UpdateProduct(
    IN p_id INT,
    IN p_name VARCHAR(255),
    IN p_code VARCHAR(20),
    IN p_description TEXT,
    IN p_price DECIMAL(10, 2),
    IN p_sale_price DECIMAL(10, 2),
    IN p_stock INT,
    IN p_status ENUM('publicado', 'oculto', 'borrador'),
    IN p_category_id INT,
    IN p_dimensions VARCHAR(100),
    IN p_includes TEXT,
    IN p_care TEXT,
    IN p_color_description VARCHAR(255),
    IN p_quantity_description VARCHAR(255),
    IN p_updated_by INT
)
BEGIN
    DECLARE current_name VARCHAR(255);
    DECLARE new_slug VARCHAR(255);
    DECLARE base_slug VARCHAR(255);
    DECLARE counter INT DEFAULT 0;
    
    SELECT name INTO current_name FROM products WHERE id = p_id;
    
    IF current_name <> p_name THEN
        -- Crear un slug base a partir del nuevo nombre
        SET base_slug = LOWER(REPLACE(p_name, ' ', '-'));
        SET base_slug = REGEXP_REPLACE(base_slug, '[^a-z0-9-]', '');
        SET new_slug = base_slug;

        -- Asegurarse de que el nuevo slug sea único
        WHILE EXISTS(SELECT 1 FROM products WHERE slug = new_slug AND id <> p_id) DO
            SET counter = counter + 1;
            SET new_slug = CONCAT(base_slug, '-', counter);
        END WHILE;
    ELSE
        SELECT slug INTO new_slug FROM products WHERE id = p_id;
    END IF;
    
    UPDATE products SET
        name = p_name,
        slug = new_slug,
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
    WHERE id = p_id;
END$$
DELIMITER ;

-- Procedimiento para asignar etiquetas a un producto
DELIMITER $$
CREATE PROCEDURE AssignTagsToProduct(
    IN p_product_id INT,
    IN p_tags_csv TEXT
)
BEGIN
    DECLARE tag_name VARCHAR(50);
    DECLARE tag_id INT;
    DECLARE done INT DEFAULT FALSE;
    DECLARE cur CURSOR FOR SELECT TRIM(SUBSTRING_INDEX(SUBSTRING_INDEX(p_tags_csv, ',', n.n), ',', -1)) as tag FROM (SELECT 1 as n UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5) n WHERE n.n <= 1 + (LENGTH(p_tags_csv) - LENGTH(REPLACE(p_tags_csv, ',', '')));
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    -- Eliminar las etiquetas existentes para este producto
    DELETE FROM product_tags WHERE product_id = p_product_id;

    OPEN cur;
    read_loop: LOOP
        FETCH cur INTO tag_name;
        IF done THEN
            LEAVE read_loop;
        END IF;

        IF tag_name <> '' THEN
            -- Buscar si la etiqueta ya existe
            SELECT id INTO tag_id FROM tags WHERE name = tag_name;
            -- Si no existe, crearla
            IF tag_id IS NULL THEN
                INSERT INTO tags (name) VALUES (tag_name);
                SET tag_id = LAST_INSERT_ID();
            END IF;
            -- Insertar la relación en la tabla de unión
            INSERT INTO product_tags (product_id, tag_id) VALUES (p_product_id, tag_id);
        END IF;
        SET tag_id = NULL;
    END LOOP;
    CLOSE cur;
END$$
DELIMITER ;

-- Procedimiento para eliminar un usuario y sus datos asociados
DELIMITER $$
CREATE PROCEDURE DeleteUser(IN p_user_id INT)
BEGIN
    -- Eliminar direcciones
    DELETE FROM addresses WHERE user_id = p_user_id;
    -- Eliminar tokens de refresco
    DELETE FROM refresh_tokens WHERE user_id = p_user_id;
    -- Eliminar tokens de reseteo de contraseña
    DELETE FROM password_reset_tokens WHERE user_id = p_user_id;
    -- Eliminar wishlist
    DELETE FROM wishlist WHERE user_id = p_user_id;
    -- Eliminar notificaciones de stock
    DELETE FROM stock_notifications WHERE user_id = p_user_id;
    -- Marcar al usuario como eliminado (borrado lógico)
    UPDATE users SET is_deleted = 1, deleted_at = NOW() WHERE id = p_user_id;
END$$
DELIMITER ;

-- Procedimiento para añadir producto a wishlist (evita duplicados)
DELIMITER $$
CREATE PROCEDURE AddProductToWishlist(IN p_user_id INT, IN p_product_id INT)
BEGIN
    IF NOT EXISTS(SELECT 1 FROM wishlist WHERE user_id = p_user_id AND product_id = p_product_id) THEN
        INSERT INTO wishlist(user_id, product_id) VALUES(p_user_id, p_product_id);
    END IF;
END$$
DELIMITER ;

-- Procedimiento para quitar producto de wishlist
DELIMITER $$
CREATE PROCEDURE RemoveProductFromWishlist(IN p_user_id INT, IN p_product_id INT)
BEGIN
    DELETE FROM wishlist WHERE user_id = p_user_id AND product_id = p_product_id;
END$$
DELIMITER ;

-- Procedimiento para crear una orden completa en una transacción
DELIMITER $$
CREATE PROCEDURE CreateFullOrderWithDetails(
    IN p_user_id INT,
    IN p_address_id INT,
    IN p_coupon_id INT,
    IN p_status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled'),
    IN p_subtotal DECIMAL(10, 2),
    IN p_discount DECIMAL(10, 2),
    IN p_shipping_cost DECIMAL(10, 2),
    IN p_total DECIMAL(10, 2),
    IN p_delivery_date DATE,
    IN p_delivery_time_slot VARCHAR(50),
    IN p_dedication TEXT,
    IN p_is_anonymous BOOLEAN,
    IN p_signature VARCHAR(255),
    IN p_items JSON
)
BEGIN
    DECLARE new_order_id INT;
    DECLARE i INT DEFAULT 0;
    DECLARE item_product_id INT;
    DECLARE item_quantity INT;
    DECLARE item_price DECIMAL(10, 2);

    -- Insertar la orden principal
    INSERT INTO orders (
        user_id, address_id, coupon_id, status, subtotal, discount, shipping_cost, total, 
        delivery_date, delivery_time_slot, dedication, is_anonymous, signature,
        created_by, updated_by
    ) VALUES (
        p_user_id, p_address_id, p_coupon_id, p_status, p_subtotal, p_discount, p_shipping_cost, p_total,
        p_delivery_date, p_delivery_time_slot, p_dedication, p_is_anonymous, p_signature,
        p_user_id, p_user_id
    );

    SET new_order_id = LAST_INSERT_ID();

    -- Iterar sobre los artículos del pedido y agregarlos
    WHILE i < JSON_LENGTH(p_items) DO
        SET item_product_id = JSON_UNQUOTE(JSON_EXTRACT(p_items, CONCAT('$[', i, '].productId')));
        SET item_quantity = JSON_UNQUOTE(JSON_EXTRACT(p_items, CONCAT('$[', i, '].quantity')));
        SET item_price = JSON_UNQUOTE(JSON_EXTRACT(p_items, CONCAT('$[', i, '].price')));

        INSERT INTO order_items (order_id, product_id, quantity, price)
        VALUES (new_order_id, item_product_id, item_quantity, item_price);

        -- Reducir el stock del producto
        UPDATE products SET stock = stock - item_quantity WHERE id = item_product_id;

        SET i = i + 1;
    END WHILE;
    
    -- Devolver el ID de la nueva orden
    SELECT new_order_id as order_id;
END$$
DELIMITER ;
