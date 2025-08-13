
const PolicySection = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <div className="mb-4">
        <h3 className="font-bold text-lg text-foreground mb-2">{title}</h3>
        {children}
    </div>
);

const PolicyList = ({ items }: { items: React.ReactNode[] }) => (
    <ul className="list-disc pl-5 space-y-1">
        {items.map((item, index) => (
            <li key={index}>{item}</li>
        ))}
    </ul>
);

const NestedList = ({ items }: { items: React.ReactNode[] }) => (
     <ul className="list-['○'] pl-5 space-y-1">
        {items.map((item, index) => (
            <li key={index}>{item}</li>
        ))}
    </ul>
);

const ShippingPolicyDisplay = ({ policy }: { policy?: string }) => {
    // While the policy prop is passed, the content is static as per the design.
    // This structure allows for future dynamic content if needed.
    return (
        <div className="text-muted-foreground text-base">
            <p className="font-bold text-foreground">Para envíos el MISMO DÍA:</p>
            <PolicyList items={[
                "Es necesario haber colocado el pedido antes de las 2:30 PM (horario de centro) del mismo día"
            ]} />

            <PolicySection title="Horarios de Entrega">
                <PolicyList items={[
                    (<>Lunes a Viernes<NestedList items={["Comienzan a las 8:00AM y nuestra última entrega es a las 7:00PM (Horario del Centro)"]} /></>),
                    (<>Sábados y Domingos<NestedList items={["Comienzan a las 9:00AM y nuestra última ruta sale a la 7:00PM (Horario del Centro)."]} /></>)
                ]} />
            </PolicySection>
            
            <PolicySection title="Día de las Madres y San Valentín">
                 <PolicyList items={[
                    "El horario de entrega es entre 7:00 AM y 7:00 PM",
                    "Por la carga de volumen no hay entregas con horario especial."
                 ]} />
            </PolicySection>

            <PolicySection title="Reprogramaciones">
                <PolicyList items={[
                    "Sabemos lo importante que es esta fecha, es por esto que nos comprometemos a entregar en el día y horario seleccionado.",
                    "Si no se encuentra el destinatario, intentaremos comunicarnos para resolver la situación.",
                    "En caso de no tener respuesta, entregaremos tu pedido con alguien cercano: vecino, compañero de trabajo o recepción.",
                    "Si nadie puede recibir el arreglo, se te notificará para reprogramar el envío."
                ]} />
            </PolicySection>

            <p>Recuerda: todas las notificaciones de tu pedido llegarán a tu correo electrónico registrado.</p>
        </div>
    );
};

export default ShippingPolicyDisplay;
