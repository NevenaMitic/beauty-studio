function Footer() {
    return (
        <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6 text-sm">

            {/* Levo */}
            <div className="text-center md:text-left">
                <p className="font-medium text-primary-foreground">LeyLuna Beauty</p>
                <p className="text-muted-foreground">
                    © {new Date().getFullYear()} Sva prava zadržana.
                </p>
            </div>

            {/* Sredina */}
            <div className="flex gap-6">
                <a href="/" className="hover:underline">
                    Početna
                </a>
                <a href="/gallery" className="hover:underline">
                    Galerija
                </a>
                <a href="/contact" className="hover:underline">
                    Kontakt
                </a>
            </div>

            {/* Desno */}
            <div className="text-muted-foreground text-center md:text-right space-y-1">

                <p className="font-medium">
                    <span className="text-primary-foreground">Izrada sajta: </span> Nevena Mitić
                </p>

                <a
                    href="mailto:nevenamitic886@gmail.com"
                    className="block hover:underline"
                >
                    nevenamitic886@gmail.com
                </a>

                <a
                    href="https://nevena-portfolio.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block hover:underline text-sm"
                >
                    Portfolio
                </a>
            </div>

        </div>
    )
}

export default Footer