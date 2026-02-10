const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground py-8">
      <div className="container mx-auto px-4 text-center text-sm opacity-80">
        <p>© {new Date().getFullYear()} Ubytovanie.sk. Všetky práva vyhradené.</p>
      </div>
    </footer>
  );
};

export default Footer;
