
const PolicySection = ({ title, children }: { title: string, children: React.ReactNode }) => (
    <div className="mb-4 last:mb-0">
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

const SubstitutionPolicyDisplay = () => {
    return (
        <div className="text-muted-foreground text-base space-y-4">
            <PolicySection title="Sustitución de Flores">
                <p className="mb-2">En Florería Florarte nos esforzamos por elaborar cada arreglo lo más parecido posible a las fotografías y descripciones del producto. Sin embargo, al ser productos artesanales y naturales, pueden presentar ligeras variaciones.</p>
                <PolicyList items={[
                    "En algunos casos, nuestros floristas podrán realizar sustituciones siempre que el arreglo final sea de igual o mayor valor.",
                    "Las rosas u otras flores principales del diseño no serán sustituidas sin tu autorización previa.",
                    "La variedad, color, tamaño y forma de las flores puede variar según la localidad, así como el tipo de base, jarrón o listón."
                ]} />
            </PolicySection>

            <hr className="my-6 border-border" />

            <PolicySection title="Sustitución de Globos">
                <p className="mb-2">Los globos son productos perecederos y sensibles al ambiente. Su durabilidad depende del clima y del cuidado con el que se manejen.</p>
                <PolicyList items={[
                    "Para prolongar su vida útil, se recomienda mantenerlos en un lugar fresco, seco y techado, sin exposición directa al sol, sin contacto con objetos punzantes y evitando dejarlos por mucho tiempo en el interior de vehículos.",
                    "Los globos inflados con helio pueden verse afectados por los cambios de temperatura (del calor al frío pueden parecer desinflados y viceversa).",
                    "Los modelos cambian constantemente, por lo cual garantizamos que se entregará un globo con la ocasión y tamaño correspondiente, aunque el diseño, color o frase pueda variar.",
                    "En caso de no contar con el globo específico, se sustituirá por otro(s) de valor equivalente.",
                    "Duración estimada: 24 a 48 horas."
                ]} />
            </PolicySection>

            <hr className="my-6 border-border" />
            
            <PolicySection title="Sustitución de Peluches">
                 <PolicyList items={[
                    "El modelo del peluche puede variar según disponibilidad.",
                    "Si el producto se entrega en mal estado (roto, sucio o dañado), se podrá solicitar el reembolso por el monto pagado, presentando evidencia fotográfica dentro de las primeras 24 horas posteriores a la entrega."
                 ]} />
            </PolicySection>
            
            <hr className="my-6 border-border" />

            <p className="font-semibold text-foreground">En Florería Florarte nos comprometemos a que tu arreglo sea especial y esté elaborado con productos de excelente calidad. Gracias por confiar en nosotros.</p>
        </div>
    );
};

export default SubstitutionPolicyDisplay;
