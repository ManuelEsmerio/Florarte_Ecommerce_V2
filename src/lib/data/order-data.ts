// src/lib/data/order-data.ts
import type { Order } from '../definitions';
import { allProducts } from './product-data';

const getProductDetails = (id: number) => {
    const product = allProducts.find(p => p.id === id);
    if (!product) {
        // En un caso real, esto podría lanzar un error o devolver un producto por defecto.
        return { name: 'Producto Desconocido', image: 'https://placehold.co/100x100.png' };
    }
    return { name: product.name, image: product.image };
};


export const allOrders: Order[] = [
    {
        id: 101,
        user_id: 2,
        customerName: "Ana Sofía R.",
        customerEmail: "ana.sofia@example.com",
        address_id: 1,
        shippingAddress: "Calle de la Flor 123, Colonia Jardín, Tequila, Jalisco 46400",
        status: 'completado',
        subtotal: 850,
        shipping_cost: 0,
        total: 850,
        delivery_date: "2024-07-22",
        delivery_time_slot: "12 PM - 5 PM",
        created_at: "2024-07-20T10:00:00Z",
        updated_at: "2024-07-22T14:30:00Z",
        items: [
            { product_id: 1, quantity: 1, price: 850, name: getProductDetails(1).name, image: getProductDetails(1).image },
        ],
        hasReview: true,
        testimonial: { id: 1, rating: 5, comment: "¡El ramo era espectacular! Mucho más bonito que en las fotos. La entrega fue puntual y el repartidor muy amable. Definitivamente volveré a comprar.", status: 'aprobado' },
        delivered_at: "2024-07-22T14:25:00Z",
        delivery_driver_id: 10,
        deliveryDriverName: "Pedro Páramo",
    },
     {
        id: 102,
        user_id: 3,
        customerName: "Carlos Mendoza",
        customerEmail: "carlos.mendoza@example.com",
        address_id: 3,
        shippingAddress: "Avenida Principal 45, Centro, El Arenal, Jalisco 45350",
        status: 'completado',
        subtotal: 900,
        shipping_cost: 100,
        total: 1000,
        delivery_date: "2024-07-21",
        delivery_time_slot: "9 AM - 1 PM",
        created_at: "2024-07-20T11:00:00Z",
        updated_at: "2024-07-21T10:15:00Z",
        items: [
            { product_id: 2, quantity: 1, price: 750, name: getProductDetails(2).name, image: getProductDetails(2).image },
            { product_id: 102, quantity: 1, price: 150, name: "Globo 'Te Quiero'", image: 'https://placehold.co/100x100.png' }
        ],
        hasReview: true,
        testimonial: { id: 2, rating: 5, comment: "Servicio impecable. Hice el pedido desde otra ciudad para mi madre en Tequila y todo salió perfecto. Las flores llegaron frescas y hermosas. ¡Muchas gracias!", status: 'aprobado' },
        delivered_at: "2024-07-21T10:10:00Z",
        delivery_driver_id: 10,
        deliveryDriverName: "Pedro Páramo",
    },
    {
        id: 103,
        user_id: 4,
        customerName: "Fernanda G.",
        customerEmail: "fernanda.g@example.com",
        address_id: 4,
        shippingAddress: "Calle Oculta 789, El Salvador, Tequila, Jalisco 46400",
        status: 'en_reparto',
        subtotal: 1200,
        shipping_cost: 0,
        total: 1200,
        delivery_date: "2024-07-28",
        delivery_time_slot: "3 PM - 8 PM",
        created_at: "2024-07-27T18:00:00Z",
        updated_at: "2024-07-28T15:00:00Z",
        items: [
            { product_id: 3, quantity: 1, price: 1200, name: getProductDetails(3).name, image: getProductDetails(3).image },
        ],
        delivery_driver_id: 11,
        deliveryDriverName: "Juan Rulfo",
    },
     {
        id: 104,
        user_id: 2,
        customerName: "Ana Sofía R.",
        customerEmail: "ana.sofia@example.com",
        address_id: 1,
        shippingAddress: "Calle de la Flor 123, Colonia Jardín, Tequila, Jalisco 46400",
        status: 'procesando',
        subtotal: 2500,
        coupon_discount: 250,
        couponCode: 'BIENVENIDA10',
        shipping_cost: 0,
        total: 2250,
        delivery_date: "2024-07-29",
        delivery_time_slot: "12 PM - 5 PM",
        created_at: "2024-07-28T09:30:00Z",
        updated_at: "2024-07-28T10:00:00Z",
        items: [
            { product_id: 4, quantity: 1, price: 2500, name: getProductDetails(4).name, image: getProductDetails(4).image },
        ]
    },
    {
        id: 105,
        user_id: 5,
        customerName: "Javier Torres",
        customerEmail: "javier.torres@example.com",
        address_id: 5,
        shippingAddress: "Camino Real 10, Amatitán, Jalisco 45380",
        status: 'pendiente',
        subtotal: 950,
        shipping_cost: 80,
        total: 1030,
        delivery_date: "2024-07-30",
        delivery_time_slot: "9 AM - 1 PM",
        created_at: "2024-07-28T12:00:00Z",
        updated_at: "2024-07-28T12:00:00Z",
        items: [
             { product_id: 5, quantity: 1, price: 950, name: getProductDetails(5).name, image: getProductDetails(5).image },
        ]
    },
      {
        id: 106,
        user_id: 6,
        customerName: "Lucía Hernández",
        customerEmail: "lucia.h@example.com",
        address_id: 6,
        shippingAddress: "Privada Escondida 1, Magdalena, Jalisco 46770",
        status: 'cancelado',
        subtotal: 1350,
        shipping_cost: 120,
        total: 1470,
        delivery_date: "2024-07-25",
        delivery_time_slot: "9 AM - 1 PM",
        created_at: "2024-07-24T10:00:00Z",
        updated_at: "2024-07-24T14:00:00Z",
        items: [
            { product_id: 6, quantity: 1, price: 1350, name: getProductDetails(6).name, image: getProductDetails(6).image },
        ]
    },
];

allOrders.forEach(order => {
    (order as any).date = new Date(order.created_at).toLocaleDateString('es-MX', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
});
