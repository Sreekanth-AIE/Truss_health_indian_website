"""Write India's IP address lists for nginx's `geo` block.

Source: APNIC's daily "delegated" statistics, which list every address block
APNIC has allocated or assigned, with the country of the organisation holding it.
The output is committed, so building the image never depends on APNIC being up.

Run from the repository root (Python 3, standard library only):
    python docker/build-geo.py
Refresh every few months; addresses change hands slowly.
"""

import datetime
import ipaddress
import pathlib
import urllib.request

SOURCE = "https://ftp.apnic.net/stats/apnic/delegated-apnic-latest"
OUT = pathlib.Path(__file__).parent / "geo"


def india_networks(lines):
    v4, v6 = [], []
    for line in lines:
        parts = line.strip().split("|")
        # registry|cc|type|start|value|date|status[|...]; skip the header and summary lines
        if len(parts) < 7 or parts[1] != "IN" or parts[6] not in ("allocated", "assigned"):
            continue
        kind, start, value = parts[2], parts[3], parts[4]
        if kind == "ipv4":
            # IPv4 gives a start address and a count, which need not be a power of two
            first = ipaddress.IPv4Address(start)
            last = first + int(value) - 1
            v4.extend(ipaddress.summarize_address_range(first, last))
        elif kind == "ipv6":
            v6.append(ipaddress.IPv6Network(f"{start}/{value}"))
    return list(ipaddress.collapse_addresses(v4)), list(ipaddress.collapse_addresses(v6))


def write(path, networks, label):
    stamp = datetime.date.today().isoformat()
    header = f"# India {label} blocks from {SOURCE}, {stamp}. Made by docker/build-geo.py; don't edit by hand.\n"
    path.write_text(header + "".join(f"{net} 1;\n" for net in networks), encoding="ascii", newline="\n")


def main():
    with urllib.request.urlopen(SOURCE, timeout=120) as response:
        lines = response.read().decode("ascii", "replace").splitlines()
    v4, v6 = india_networks(lines)
    if len(v4) < 1000 or len(v6) < 100:
        raise SystemExit(f"Too few blocks (IPv4 {len(v4)}, IPv6 {len(v6)}); the download looks incomplete. Nothing written.")
    OUT.mkdir(exist_ok=True)
    write(OUT / "india-v4.conf", v4, "IPv4")
    write(OUT / "india-v6.conf", v6, "IPv6")
    print(f"Wrote {len(v4)} IPv4 and {len(v6)} IPv6 blocks to {OUT}")


if __name__ == "__main__":
    main()
