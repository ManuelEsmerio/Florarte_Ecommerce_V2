-- Florería Florarte - Esquema de Base de Datos y Datos de Prueba
-- Versión: 1.0
-- Motor: MySQL 5.7+

SET NAMES utf8mb4;
SET time_zone = '+00:00';
SET foreign_key_checks = 0;

--
-- Estructura de la tabla `users`
--
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` enum('customer','admin','delivery') NOT NULL DEFAULT 'customer',
  `profilePic` varchar(255) DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `loyalty_points` int(11) DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Datos para la tabla `users`
--
INSERT INTO `users` (`id`, `name`, `email`, `password`, `phone`, `role`, `profilePic`, `is_deleted`, `created_at`, `loyalty_points`) VALUES
(1, 'Admin Florarte', 'admin@florarte.com', 'password123', NULL, 'admin', 'https://i.pravatar.cc/150?img=10', 0, '2024-01-10 10:00:00', 0),
(2, 'Juan Pérez', 'juan.perez@example.com', 'password123', '3312345678', 'customer', 'https://i.pravatar.cc/150?img=11', 0, '2024-06-15 11:30:00', 150),
(3, 'Maria Garcia', 'maria.garcia@example.com', 'password123', '3322334455', 'customer', 'https://i.pravatar.cc/150?img=12', 0, '2024-07-01 15:00:00', 325),
(4, 'Fernanda G.', 'fernanda.g@example.com', 'password123', NULL, 'customer', 'https://i.pravatar.cc/150?img=3', 0, '2024-07-20 12:00:00', 0),
(5, 'Javier Torres', 'javier.torres@example.com', 'password123', NULL, 'customer', 'https://i.pravatar.cc/150?img=4', 0, '2024-07-19 09:00:00', 0),
(6, 'Lucía Hernández', 'lucia.h@example.com', 'password123', NULL, 'customer', 'https://i.pravatar.cc/150?img=5', 0, '2024-07-18 18:00:00', 0),
(7, 'Ricardo Vargas', 'ricardo.vargas@example.com', 'password123', NULL, 'customer', 'https://i.pravatar.cc/150?img=6', 0, '2024-07-17 11:00:00', 0),
(10, 'Pedro Páramo', 'pedro.paramo@florarte.com', 'password123', NULL, 'delivery', 'https://i.pravatar.cc/150?img=13', 0, '2024-02-01 09:00:00', 0),
(11, 'Juan Rulfo', 'juan.rulfo@florarte.com', 'password123', NULL, 'delivery', 'https://i.pravatar.cc/150?img=14', 0, '2024-03-01 09:00:00', 0);


--
-- Estructura de la tabla `addresses`
--
DROP TABLE IF EXISTS `addresses`;
CREATE TABLE `addresses` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `recipientName` varchar(255) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `streetName` varchar(255) NOT NULL,
  `streetNumber` varchar(50) NOT NULL,
  `interiorNumber` varchar(50) DEFAULT NULL,
  `neighborhood` varchar(100) NOT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(100) NOT NULL,
  `postalCode` varchar(10) NOT NULL,
  `addressType` enum('casa','hotel','restaurante','oficina','hospital','capilla-funeral','escuela-universidad','banco','departamento','otro') NOT NULL,
  `reference_notes` text,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `addresses_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Datos para la tabla `addresses`
--
INSERT INTO `addresses` (`id`, `user_id`, `name`, `recipientName`, `phone`, `streetName`, `streetNumber`, `interiorNumber`, `neighborhood`, `city`, `state`, `postalCode`, `addressType`, `reference_notes`) VALUES
(1, 2, 'Casa', 'Juan Pérez', '3312345678', 'Calle Ficticia', '123', NULL, 'Colonia Inventada', 'Tequila', 'Jalisco', '46400', 'casa', 'Casa blanca con portón negro'),
(2, 2, 'Oficina', 'Juan Pérez (Recepción)', '3387654321', 'Avenida Principal', '789', NULL, 'Zona Industrial', 'Tequila', 'Jalisco', '46405', 'oficina', NULL),
(3, 3, 'Casa de mis papás', 'Señora Garcia', '3322334455', 'Privada Girasol', '45', 'A', 'Residencial Las Flores', 'El Arenal', 'Jalisco', '45350', 'casa', NULL);


--
-- Estructura de la tabla `categories`
--
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `prefix` varchar(10) NOT NULL,
  `description` text,
  `image_url` varchar(255) DEFAULT NULL,
  `parent_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `parent_id` (`parent_id`),
  CONSTRAINT `categories_ibfk_1` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Datos para la tabla `categories`
--
INSERT INTO `categories` (`id`, `name`, `slug`, `prefix`, `description`, `image_url`, `parent_id`) VALUES
(1, 'Arreglos Florales', 'arreglos', 'ARR', 'Diseños únicos para toda ocasión, elaborados con las flores más frescas.', '/assets/categories/arreglos.webp', NULL),
(2, 'Ramos Buchones', 'ramos', 'RAM', 'Impresionantes ramos que nunca pasan desapercibidos, perfectos para grandes gestos.', '/assets/categories/ramos.webp', 1),
(3, 'Plantas', 'plantas', 'PLA', 'Un regalo que perdura. Encuentra orquídeas, suculentas y más plantas de interior.', '/assets/categories/plantas.webp', NULL),
(4, 'Paquetes y Regalos', 'paquetes', 'PAQ', 'Combina flores con globos, chocolates o peluches para crear el regalo perfecto.', '/assets/categories/paquetes.webp', NULL),
(5, 'Globos', 'globos', 'GLO', 'Añade un toque de celebración a tu regalo con nuestra selección de globos.', '/assets/categories/globos.webp', 4),
(6, 'Chocolates y Dulces', 'chocolates', 'CHO', 'Endulza su día con nuestra variedad de chocolates y dulces gourmet.', '/assets/categories/chocolates.webp', 4),
(7, 'Peluches', 'peluches', 'PEL', 'Un compañero suave y tierno para acompañar tus flores.', '/assets/categories/peluches.webp', 4),
(8, 'Pasteles', 'pastel', 'PAS', 'Celebra con un delicioso pastel para complementar tu arreglo floral.', 'https://placehold.co/400x300.png', 4),
(9, 'Complementos', 'complemento', 'COM', 'Categoría interna para complementos. No mostrar en la UI principal.', 'https://placehold.co/400x300.png', NULL),
(10, 'Flores Exóticas', 'flores-exoticas', 'EXO', 'Descubre arreglos únicos con flores exóticas y poco comunes.', 'https://placehold.co/400x300.png', 1);

--
-- Estructura de la tabla `occasions`
--
DROP TABLE IF EXISTS `occasions`;
CREATE TABLE `occasions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `slug` varchar(100) NOT NULL,
  `description` text,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Datos para la tabla `occasions`
--
INSERT INTO `occasions` (`id`, `name`, `slug`, `description`) VALUES
(1, 'Cumpleaños', 'cumpleanos', 'Arreglos y regalos perfectos para celebrar un año más de vida.'),
(2, 'Aniversario', 'aniversario', 'Demuestra tu amor y celebra un año más juntos con estos detalles.'),
(3, 'Amor y Romance', 'amor', 'Expresa tus sentimientos más profundos con flores que hablan de amor.'),
(4, 'Agradecimiento', 'gracias', 'Una hermosa manera de decir "gracias" a alguien especial.'),
(5, 'Recupérate Pronto', 'recuperate', 'Envía buenos deseos y una pronta recuperación con flores alegres.'),
(6, 'Nacimiento', 'nacimiento', 'Celebra la llegada de un nuevo miembro a la familia.'),
(7, 'Condolencias', 'condolencias', 'Expresa tu pésame y solidaridad en momentos difíciles.'),
(8, 'Graduación', 'graduacion', 'Felicita a los graduados por su gran logro.'),
(9, 'Inauguración', 'inauguracion', 'Desea éxito y prosperidad en un nuevo comienzo o negocio.'),
(10, 'Día de las Madres', 'dia-de-madres', 'El detalle perfecto para la mujer más importante de tu vida.');

--
-- Estructura de la tabla `products`
--
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `code` varchar(50) NOT NULL,
  `description` text,
  `price` decimal(10,2) NOT NULL,
  `sale_price` decimal(10,2) DEFAULT NULL,
  `stock` int(11) NOT NULL,
  `has_variants` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('publicado','oculto','borrador') NOT NULL DEFAULT 'borrador',
  `category_id` int(11) NOT NULL,
  `care` text,
  `includes` text,
  `dimensions` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Datos para la tabla `products`
--
INSERT INTO `products` (`id`, `name`, `slug`, `code`, `description`, `price`, `sale_price`, `stock`, `has_variants`, `status`, `category_id`, `care`, `includes`, `dimensions`) VALUES
(1, 'Ramo de 12 Rosas Rojas', 'ramo-12-rosas-rojas', 'ARR001', 'Un clásico que nunca falla. Doce rosas rojas de tallo largo, cuidadosamente seleccionadas y arregladas para expresar amor y pasión.', 850.00, NULL, 20, 0, 'publicado', 1, 'Mantener en agua fresca y cortar los tallos cada dos días.', '12 rosas rojas, follaje de eucalipto, envoltura premium y listón de seda.', 'Aprox. 60cm de alto x 40cm de ancho.'),
(2, 'Arreglo de Girasoles "Sol de Tequila"', 'arreglo-girasoles-sol-tequila', 'ARR002', 'Ilumina su día con la alegría de los girasoles. Un arreglo vibrante y lleno de energía positiva, perfecto para celebrar la vida.', 750.00, NULL, 15, 0, 'publicado', 1, 'Cambiar el agua diariamente. Evitar la luz solar directa.', '10 girasoles, solidago, y follaje variado en base de cerámica blanca.', 'Aprox. 50cm de alto x 35cm de ancho.'),
(3, 'Caja de Rosas y Tulipanes', 'caja-rosas-tulipanes', 'ARR003', 'Elegancia y sofisticación en una caja. Combinación de rosas suaves y tulipanes coloridos, presentados en una elegante caja redonda.', 1200.00, 1050.00, 10, 0, 'publicado', 1, 'Las flores vienen en espuma floral. Añadir un poco de agua cada dos días.', 'Rosas, tulipanes y claveles en caja de lujo redonda.', 'Diámetro 30cm, Alto 25cm.'),
(4, 'Ramo Buchón de Rosas', 'ramo-buchon-rosas', 'RAM001', 'Para un impacto inolvidable. Rosas premium envueltas en un estilo "buchón" que roba todas las miradas. Elige el color y la cantidad para crear el regalo perfecto.', 0.00, NULL, 0, 1, 'publicado', 2, 'Al recibir, cortar los tallos 2cm en diagonal y colocar en un jarrón grande con suficiente agua fresca. Cambiar el agua cada día y mantener alejado del sol directo.', 'Rosas de la más alta calidad, envoltura de papel coreano de lujo, y un gran listón de seda a juego.', 'Varía según la cantidad de rosas.'),
(5, 'Orquídea Phalaenopsis Blanca', 'orquidea-phalaenopsis-blanca', 'PLA001', 'Un regalo elegante y duradero. La orquídea Phalaenopsis es conocida por su belleza y facilidad de cuidado relativo.', 950.00, NULL, 12, 0, 'publicado', 3, 'Regar una vez por semana, solo cuando el sustrato esté seco. No encharcar. Necesita luz indirecta.', 'Orquídea de dos varas en maceta de cerámica.', 'Aprox. 60-70cm de alto.'),
(6, 'Paquete Cumpleaños Feliz', 'paquete-cumpleanos-feliz', 'PAQ001', 'El kit completo para celebrar. Incluye un vibrante arreglo floral, un globo de cumpleaños y deliciosos chocolates.', 1350.00, NULL, 10, 0, 'publicado', 4, NULL, 'Arreglo de gerberas y rosas, globo metálico de 18", y caja de chocolates Ferrero Rocher de 8 pz.', NULL),
(7, 'Ramo Buchón de 100 Tulipanes', 'ramo-buchon-tulipanes', 'RAM002', 'Un impresionante ramo con 100 tulipanes frescos de colores variados, ideal para una declaración de amor elegante y original.', 3200.00, 2950.00, 8, 0, 'publicado', 2, 'Mantener en agua fresca y en un lugar fresco, lejos del sol directo.', '100 tulipanes de colores variados, envoltura de lujo y listón.', 'Aprox. 65cm de alto x 55cm de ancho.'),
(8, 'Arreglo de Orquídeas y Aves del Paraíso', 'arreglo-orquideas-aves-paraiso', 'EXO001', 'Un diseño exótico y tropical que combina la elegancia de las orquídeas con la vibrante forma de las aves del paraíso.', 1800.00, NULL, 7, 0, 'publicado', 10, 'Pulverizar agua sobre las hojas ocasionalmente. Mantener en un lugar iluminado sin sol directo.', 'Orquídeas Cymbidium, Aves del Paraíso, y follajes tropicales en base de cerámica alta.', 'Aprox. 80cm de alto x 50cm de ancho.'),
(9, 'Diseño Tropical con Anturios', 'diseno-tropical-anturios', 'EXO002', 'Un arreglo moderno y minimalista con la distintiva belleza de los anturios rojos y follajes exóticos.', 1650.00, NULL, 11, 0, 'publicado', 10, 'Mantener la espuma floral húmeda. Limpiar las hojas con un paño húmedo.', 'Anturios rojos, hojas de monstera, y otros follajes en base de vidrio.', 'Aprox. 70cm de alto x 45cm de ancho.'),
(10, 'Canasta de Lirios y Margaritas', 'canasta-lirios-margaritas', 'ARR004', 'Una canasta campestre que evoca frescura y ternura. La combinación de lirios perfumados y margaritas alegres es ideal para enviar buenos deseos.', 0.00, NULL, 0, 1, 'publicado', 1, 'Las flores vienen en espuma floral. Añadir un vaso de agua fresca al centro de la espuma cada dos días.', 'Canasta de mimbre tejida a mano, flores variadas, y tarjeta para dedicatoria.', 'Varía según el tamaño seleccionado.'),
(101, 'Globo "Feliz Cumpleaños"', 'globo-feliz-cumpleanos', 'GLO001', 'Globo metálico de 18 pulgadas con helio.', 150.00, NULL, 50, 0, 'publicado', 5, NULL, NULL, NULL),
(102, 'Caja de Chocolates Ferrero Rocher (16 pz)', 'chocolates-ferrero-16', 'CHO001', 'Clásicos chocolates Ferrero Rocher en presentación de 16 piezas.', 250.00, NULL, 30, 0, 'publicado', 6, NULL, NULL, NULL),
(103, 'Oso de Peluche Clásico', 'oso-peluche-clasico', 'PEL001', 'Tierno oso de peluche color café, 30cm de alto.', 350.00, NULL, 25, 0, 'publicado', 7, NULL, NULL, NULL),
(104, 'Pastel de Chocolate Individual', 'pastel-chocolate-individual', 'PAS001', 'Deliciosa rebanada de pastel de chocolate para endulzar el momento.', 180.00, NULL, 15, 0, 'publicado', 8, NULL, NULL, NULL);

--
-- Estructura de la tabla `product_variants`
--
DROP TABLE IF EXISTS `product_variants`;
CREATE TABLE `product_variants` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `sale_price` decimal(10,2) DEFAULT NULL,
  `stock` int(11) NOT NULL,
  `code` varchar(50) DEFAULT NULL,
  `description` text,
  `dimensions` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `product_variants_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Datos para la tabla `product_variants`
--
INSERT INTO `product_variants` (`id`, `product_id`, `name`, `price`, `sale_price`, `stock`, `code`, `description`, `dimensions`) VALUES
(1, 4, '50 Rosas', 2500.00, 2300.00, 10, 'RAM001-50', 'Un impresionante ramo con 50 rosas frescas, perfecto para una gran declaración.', 'Aprox. 70cm de alto'),
(2, 4, '100 Rosas', 4800.00, NULL, 5, 'RAM001-100', 'El máximo lujo. Cien rosas para expresar un amor sin límites. Un regalo que dejará sin palabras.', 'Aprox. 80cm de alto'),
(3, 4, '200 Rosas', 9000.00, NULL, 0, 'RAM001-200', 'La extravagancia hecha ramo. Doscientas rosas para el gesto más grandioso e inolvidable.', 'Aprox. 90cm de alto'),
(4, 10, 'Pequeña', 650.00, NULL, 15, 'ARR004-S', 'Un detalle encantador. Incluye 2 varas de lirio y un generoso manojo de margaritas.', 'Aprox. 30cm de alto'),
(5, 10, 'Mediana', 890.00, 850.00, 10, 'ARR004-M', 'El tamaño perfecto para sorprender. Incluye 4 varas de lirio, margaritas y follaje extra.', 'Aprox. 40cm de alto'),
(6, 10, 'Grande', 1150.00, NULL, 8, 'ARR004-L', 'Una canasta abundante y espectacular. Con 6 varas de lirio y el doble de margaritas para un gran impacto.', 'Aprox. 50cm de alto');


--
-- Estructura de la tabla `product_images`
--
DROP TABLE IF EXISTS `product_images`;
CREATE TABLE `product_images` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `product_id` int(11) NOT NULL,
  `src` varchar(255) NOT NULL,
  `alt` varchar(255) DEFAULT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `product_images_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Datos para la tabla `product_images`
--
INSERT INTO `product_images` (`product_id`, `src`, `alt`, `is_primary`) VALUES
(1, '/assets/products/ramo-rosas-rojas.webp', 'Ramo clásico de 12 rosas rojas', 1),
(1, '/assets/products/ramo-rosas-rojas-2.webp', 'Vista superior del ramo de rosas', 0),
(2, '/assets/products/arreglo-girasoles.webp', 'Arreglo de girasoles en base de cerámica', 1),
(3, '/assets/products/caja-rosas-tulipanes.webp', 'Caja redonda con rosas y tulipanes', 1),
(4, '/assets/products/ramo-buchon-50.webp', 'Ramo buchón de 50 rosas', 1),
(5, '/assets/products/orquidea-blanca.webp', 'Orquídea Phalaenopsis en maceta', 1),
(6, '/assets/products/paquete-cumpleanos.webp', 'Paquete de cumpleaños con flores y regalos', 1),
(7, '/assets/products/ramo-buchon-tulipanes.webp', 'Ramo buchón de 100 tulipanes de colores', 1),
(8, '/assets/products/arreglo-exotico-1.webp', 'Arreglo floral con orquídeas y aves del paraíso', 1),
(9, '/assets/products/arreglo-exotico-2.webp', 'Arreglo moderno con anturios rojos', 1),
(10, '/assets/products/canasta-flores-1.webp', 'Canasta de Lirios y Margaritas', 1),
(101, '/assets/complements/globo-cumpleanos.webp', 'Globo metálico de feliz cumpleaños', 1),
(102, '/assets/complements/chocolates-ferrero.webp', 'Caja de chocolates Ferrero Rocher', 1),
(103, '/assets/complements/oso-peluche.webp', 'Oso de peluche clásico color café', 1),
(104, '/assets/complements/pastel-chocolate.webp', 'Rebanada de pastel de chocolate', 1);

--
-- Estructura de la tabla `product_occasions`
--
DROP TABLE IF EXISTS `product_occasions`;
CREATE TABLE `product_occasions` (
  `product_id` int(11) NOT NULL,
  `occasion_id` int(11) NOT NULL,
  PRIMARY KEY (`product_id`,`occasion_id`),
  KEY `occasion_id` (`occasion_id`),
  CONSTRAINT `product_occasions_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `product_occasions_ibfk_2` FOREIGN KEY (`occasion_id`) REFERENCES `occasions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Datos para la tabla `product_occasions`
--
INSERT INTO `product_occasions` (`product_id`, `occasion_id`) VALUES
(1, 2), (1, 3), (2, 1), (2, 4), (3, 2), (3, 3), (4, 2), (4, 3),
(5, 4), (5, 9), (6, 1), (7, 2), (7, 3), (8, 4), (8, 9), (9, 4), (9, 9),
(10, 4), (10, 5);


--
-- Estructura de la tabla `coupons`
--
DROP TABLE IF EXISTS `coupons`;
CREATE TABLE `coupons` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL,
  `description` text,
  `discount_type` enum('percentage','fixed') NOT NULL,
  `discount_value` decimal(10,2) NOT NULL,
  `valid_from` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `valid_until` timestamp NOT NULL,
  `scope` enum('global','specific') NOT NULL DEFAULT 'global',
  `max_uses` int(11) DEFAULT NULL,
  `uses_count` int(11) NOT NULL DEFAULT 0,
  `user_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `coupons_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Datos para la tabla `coupons`
--
INSERT INTO `coupons` (`id`, `code`, `description`, `discount_type`, `discount_value`, `valid_from`, `valid_until`, `scope`, `max_uses`, `uses_count`, `user_id`) VALUES
(1, 'VERANO2024', '20% de descuento en toda la tienda para la temporada de verano.', 'percentage', 20.00, '2024-06-01 00:00:00', '2024-08-31 23:59:59', 'global', 100, 25, NULL),
(2, 'BIENVENIDA10', '10% de descuento en tu primera compra.', 'percentage', 10.00, '2024-01-01 00:00:00', '2024-12-31 23:59:59', 'global', NULL, 150, NULL),
(3, 'REGALOJUAN', 'Cupón especial de $150 para Juan Pérez.', 'fixed', 150.00, '2024-07-01 00:00:00', '2024-07-31 23:59:59', 'specific', 1, 0, 2),
(4, 'AMORFLORAL', '15% de descuento en la categoría de Arreglos Florales.', 'percentage', 15.00, '2024-02-01 00:00:00', '2024-02-14 23:59:59', 'global', 200, 180, NULL),
(5, 'CLIENTEVIP', '$200 de descuento para clientes VIP.', 'fixed', 200.00, '2024-07-01 00:00:00', '2025-01-01 23:59:59', 'specific', 1, 1, 3);


--
-- Estructura de la tabla `orders`
--
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `address_id` int(11) NOT NULL,
  `coupon_id` int(11) DEFAULT NULL,
  `status` enum('pending','processing','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
  `subtotal` decimal(10,2) NOT NULL,
  `discount` decimal(10,2) DEFAULT 0.00,
  `shipping_cost` decimal(10,2) DEFAULT 0.00,
  `total` decimal(10,2) NOT NULL,
  `delivery_date` date NOT NULL,
  `delivery_time_slot` varchar(50) NOT NULL,
  `dedication` text,
  `is_anonymous` tinyint(1) DEFAULT 0,
  `signature` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `delivery_driver_id` int(11) DEFAULT NULL,
  `delivery_notes` text,
  `delivered_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `address_id` (`address_id`),
  KEY `coupon_id` (`coupon_id`),
  KEY `delivery_driver_id` (`delivery_driver_id`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`address_id`) REFERENCES `addresses` (`id`),
  CONSTRAINT `orders_ibfk_3` FOREIGN KEY (`coupon_id`) REFERENCES `coupons` (`id`) ON DELETE SET NULL,
  CONSTRAINT `orders_ibfk_4` FOREIGN KEY (`delivery_driver_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Datos para la tabla `orders`
--
INSERT INTO `orders` (`id`, `user_id`, `address_id`, `coupon_id`, `status`, `subtotal`, `discount`, `shipping_cost`, `total`, `delivery_date`, `delivery_time_slot`, `created_at`, `delivery_driver_id`) VALUES
(101, 2, 1, NULL, 'delivered', 850.00, 0.00, 0.00, 850.00, '2024-07-22', '12 PM - 5 PM', '2024-07-20 10:00:00', 10),
(102, 3, 3, NULL, 'delivered', 900.00, 0.00, 100.00, 1000.00, '2024-07-21', '9 AM - 1 PM', '2024-07-20 11:00:00', 10),
(103, 4, 1, NULL, 'shipped', 1200.00, 0.00, 0.00, 1200.00, '2024-07-28', '3 PM - 8 PM', '2024-07-27 18:00:00', 11),
(104, 2, 1, 2, 'processing', 2500.00, 250.00, 0.00, 2250.00, '2024-07-29', '12 PM - 5 PM', '2024-07-28 09:30:00', NULL),
(105, 5, 2, NULL, 'pending', 950.00, 0.00, 80.00, 1030.00, '2024-07-30', '9 AM - 1 PM', '2024-07-28 12:00:00', NULL),
(106, 6, 3, NULL, 'cancelled', 1350.00, 0.00, 120.00, 1470.00, '2024-07-25', '9 AM - 1 PM', '2024-07-24 10:00:00', NULL);


--
-- Estructura de la tabla `order_items`
--
DROP TABLE IF EXISTS `order_items`;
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Datos para la tabla `order_items`
--
INSERT INTO `order_items` (`order_id`, `product_id`, `quantity`, `price`) VALUES
(101, 1, 1, 850.00),
(102, 2, 1, 750.00),
(102, 102, 1, 150.00),
(103, 3, 1, 1200.00),
(104, 4, 1, 2500.00),
(105, 5, 1, 950.00),
(106, 6, 1, 1350.00);

--
-- Estructura de la tabla `testimonials`
--
DROP TABLE IF EXISTS `testimonials`;
CREATE TABLE `testimonials` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `order_id` int(11) DEFAULT NULL,
  `rating` int(1) NOT NULL,
  `comment` text NOT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `order_id` (`order_id`),
  CONSTRAINT `testimonials_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `testimonials_ibfk_2` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

--
-- Datos para la tabla `testimonials`
--
INSERT INTO `testimonials` (`id`, `user_id`, `order_id`, `rating`, `comment`, `status`, `created_at`) VALUES
(1, 2, 101, 5, '¡El ramo era espectacular! Mucho más bonito que en las fotos. La entrega fue puntual y el repartidor muy amable. Definitivamente volveré a comprar.', 'approved', '2024-07-22 10:00:00'),
(2, 3, 102, 5, 'Servicio impecable. Hice el pedido desde otra ciudad para mi madre en Tequila y todo salió perfecto. Las flores llegaron frescas y hermosas. ¡Muchas gracias!', 'approved', '2024-07-21 15:30:00'),
(3, 4, 103, 4, 'El arreglo estaba muy bonito y las flores de buena calidad. Solo un pequeño detalle, el globo que elegí no estaba disponible y lo cambiaron por otro. Hubiera preferido que me avisaran.', 'approved', '2024-07-20 12:00:00'),
(4, 5, NULL, 5, 'La mejor florería de la región. Siempre atentos, puntuales y con unos diseños florales que sorprenden. Los recomiendo al 100%.', 'approved', '2024-07-19 09:00:00'),
(5, 6, NULL, 5, 'Pedí un paquete con flores y chocolates para un aniversario y superó mis expectativas. Excelente presentación y calidad. Mi pareja quedó encantada.', 'pending', '2024-07-18 18:00:00'),
(6, 7, NULL, 3, 'El producto es bueno pero la entrega se retrasó un poco.', 'rejected', '2024-07-17 11:00:00');

SET foreign_key_checks = 1;

