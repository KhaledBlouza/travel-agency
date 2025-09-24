// apps/web/src/components/Footer.jsx
const Footer = () => {
  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-semibold mb-3">Travel Agency</h3>
            <p className="text-sm text-muted-foreground">
              Votre partenaire voyage de confiance en Tunisie.
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-3">Services</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Réservation d'hôtels</li>
              <li>Location de voitures</li>
              <li>Billets d'avion</li>
              <li>Packages voyage</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-3">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Centre d'aide</li>
              <li>Nous contacter</li>
              <li>Réclamations</li>
              <li>FAQ</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-3">Légal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Conditions d'utilisation</li>
              <li>Politique de confidentialité</li>
              <li>Cookies</li>
            </ul>
          </div>
        </div>
        <div className="border-t mt-6 pt-6 text-center text-sm text-muted-foreground">
          © 2025 Travel Agency. Tous droits réservés.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
