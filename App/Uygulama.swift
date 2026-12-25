import SwiftUI
import WebKit

let lacivert = Color(red: 0.043, green: 0.078, blue: 0.220)
let turkuaz = Color(red: 0.055, green: 0.522, blue: 0.592)
let kirmizi = Color(red: 0.89, green: 0.04, blue: 0.09)

@main struct RealBrosTV: App {
    @StateObject private var depo = Depo()
    var body: some Scene { WindowGroup { Ana().environmentObject(depo).tint(turkuaz).task { await depo.yenile() } } }
}

struct Ana: View {
    @State private var sekme = UserDefaults.standard.string(forKey: "sekme") ?? "haber"
    var body: some View {
        TabView(selection: $sekme) {
            HaberSekme().tabItem { Label("Haberler", systemImage: "newspaper") }.tag("haber")
            MacSekme().tabItem { Label("Maçlar", systemImage: "calendar") }.tag("mac")
            VideoSekme().tabItem { Label("Videolar", systemImage: "play.rectangle") }.tag("video")
            KayitSekme().tabItem { Label("Kaydedilenler", systemImage: "bookmark") }.tag("kayit")
            AyarSekme().tabItem { Label("Bilgi", systemImage: "info.circle") }.tag("ayar")
        }
    }
}

struct Satir: View {
    let h: Haber
    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Resim(url: h.resim).frame(width: 112, height: 72).clipShape(RoundedRectangle(cornerRadius: 8))
            VStack(alignment: .leading, spacing: 4) {
                Text((h.iddia == true ? "İDDİA · " : "") + (h.kategori ?? "")).font(.caption.bold()).foregroundStyle(kirmizi)
                Text(h.baslik).font(.headline)
                Text(h.gun).font(.caption).foregroundStyle(.secondary)
            }
        }.padding(.vertical, 4).accessibilityElement(children: .combine)
    }
}

struct Resim: View {
    let url: URL?
    var body: some View {
        AsyncImage(url: url) { f in
            if let i = f.image { i.resizable().scaledToFill() }
            else { ZStack { lacivert; Image("Logo").resizable().scaledToFit().padding(8) } }
        }.accessibilityHidden(true)
    }
}

struct HaberSekme: View {
    @EnvironmentObject var depo: Depo
    @AppStorage("konu") private var konu = "TÜMÜ"
    @State private var ara = ""
    @State private var yol: [Haber] = []
    var konular: [String] { var g: [String] = ["TÜMÜ"]; for h in depo.haberler { if let k = h.kategori, !g.contains(k) { g.append(k) } }; return g }
    var liste: [Haber] {
        depo.haberler.filter { (konu == "TÜMÜ" || $0.kategori == konu) &&
            (ara.isEmpty || ($0.baslik + " " + ($0.ozet ?? "")).range(of: ara, options: [.caseInsensitive, .diacriticInsensitive], locale: Locale(identifier: "tr_TR")) != nil) }
    }
    var body: some View {
        NavigationStack(path: $yol) {
            List {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack { ForEach(konular, id: \.self) { k in
                        Button(k) { konu = k }.font(.subheadline.bold()).padding(.horizontal, 14).frame(minHeight: 44)
                            .background(k == konu ? lacivert : Color(.secondarySystemFill)).foregroundStyle(k == konu ? .white : .primary)
                            .clipShape(Capsule()).buttonStyle(.plain).accessibilityAddTraits(k == konu ? .isSelected : [])
                    } }.padding(.horizontal, 16)
                }.listRowInsets(EdgeInsets()).listRowSeparator(.hidden)
                if depo.cevrimdisi { Label("Yeni haberler alınamadı. Son kaydedilenler gösteriliyor.", systemImage: "wifi.slash").font(.footnote) }
                ForEach(liste) { h in NavigationLink(value: h) { Satir(h: h) } }
                if liste.isEmpty { Text("Haber bulunamadı.").foregroundStyle(.secondary) }
            }
            .listStyle(.plain).navigationTitle("Real Bros TV").searchable(text: $ara, prompt: "Haberlerde ara")
            .refreshable { await depo.yenile() }
            .navigationDestination(for: Haber.self) { Yazi(h: $0) }
            .onAppear { if UserDefaults.standard.bool(forKey: "ilkYazi"), yol.isEmpty, let h = depo.haberler.first { yol = [h] } }
        }
    }
}

struct Yazi: View {
    @EnvironmentObject var depo: Depo
    let h: Haber
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                if let v = h.videoId { YouTube(id: v).aspectRatio(16 / 9, contentMode: .fit) }
                else { Resim(url: h.resim).aspectRatio(16 / 9, contentMode: .fit).clipShape(RoundedRectangle(cornerRadius: 12)) }
                if let f = h.fotoKredi { Text(f).font(.caption).foregroundStyle(.secondary) }
                Text((h.iddia == true ? "İDDİA · " : "") + (h.kategori ?? "")).font(.subheadline.bold()).foregroundStyle(kirmizi)
                Text(h.baslik).font(.title.bold())
                Text([h.gun, h.yazar ?? ""].filter { !$0.isEmpty }.joined(separator: " · ")).font(.subheadline).foregroundStyle(.secondary)
                if let o = h.ozet { Text(o).font(.title3) }
                ForEach(Array((h.metin ?? []).enumerated()), id: \.offset) { _, p in Text(p).font(.body).lineSpacing(5) }
                if let b = h.buton, let u = URL(string: b.url ?? "") { Link(b.ad ?? "Aç", destination: u).buttonStyle(.borderedProminent) }
                ForEach(h.kaynaklar, id: \.self) { k in if let u = URL(string: k.url ?? "") { Link("Kaynak: \(k.ad ?? u.host ?? "")", destination: u) } }
            }.padding().frame(maxWidth: 720, alignment: .leading).frame(maxWidth: .infinity)
        }
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            Button { depo.kaydet(h) } label: { Image(systemName: depo.kayitli.contains(h.id) ? "bookmark.fill" : "bookmark") }
                .accessibilityLabel(depo.kayitli.contains(h.id) ? "Kaydı kaldır" : "Kaydet")
            ShareLink(item: h.adres)
        }
    }
}

struct MacSekme: View {
    @EnvironmentObject var depo: Depo
    @State private var izinYok = false
    var body: some View {
        NavigationStack {
            List {
                Section("Real Madrid") { ForEach(depo.futbol) { satir($0) }; if depo.futbol.isEmpty { Text("Yakında maç yok.") } }
                Section("NBA") { ForEach(depo.nba) { satir($0) }; if depo.nba.isEmpty { Text("Yakında maç yok.") } }
            }
            .navigationTitle("Maçlar").refreshable { await depo.yenile() }
            .alert("Bildirim izni kapalı", isPresented: $izinYok) { Button("Tamam") {} } message: { Text("Maç hatırlatması için iPhone Ayarlar bölümünden Real Bros TV bildirimlerini aç.") }
        }
    }
    func satir(_ m: Mac) -> some View {
        HStack {
            VStack(alignment: .leading, spacing: 5) {
                Text("\(m.tur) · \(m.gun)").font(.subheadline.bold()).foregroundStyle(turkuaz)
                Text(m.mac).font(.title3.bold())
                Text(m.saatVar ? "Türkiye \(m.saat("Europe/Istanbul"))   Avrupa \(m.saat("Europe/Zurich"))" : "Saat henüz belli değil").font(.headline)
                if let y = m.yer { Text(y).font(.subheadline).foregroundStyle(.secondary) }
            }
            Spacer()
            if m.saatVar && m.tarih.timeIntervalSinceNow > 1800 {
                let acik = depo.hatirlat.contains(m.id)
                Button { Task { if !(await depo.hatirlatmaDegistir(m)) { izinYok = true } } } label: { Image(systemName: acik ? "bell.fill" : "bell").font(.title3).frame(width: 44, height: 44) }
                    .buttonStyle(.borderless).accessibilityLabel(acik ? "Hatırlatmayı kapat" : "Maçtan 30 dakika önce hatırlat")
            }
        }.padding(.vertical, 4)
    }
}

struct VideoSekme: View {
    @EnvironmentObject var depo: Depo
    var body: some View {
        NavigationStack {
            List { ForEach(depo.bolumler) { b in
                Section(b.ad) { ForEach(b.v) { v in
                    NavigationLink { VideoSayfa(v: v) } label: {
                        HStack(spacing: 12) {
                            Resim(url: URL(string: "https://i.ytimg.com/vi/\(v.id)/mqdefault.jpg")).frame(width: 128, height: 72).clipShape(RoundedRectangle(cornerRadius: 8))
                            VStack(alignment: .leading, spacing: 4) { Text(v.baslik).font(.subheadline.bold()).lineLimit(3); if let s = v.sure { Text(s).font(.caption).foregroundStyle(.secondary) } }
                        }
                    }
                } }
            } }.navigationTitle("Videolar").refreshable { await depo.yenile() }
        }
    }
}

struct VideoSayfa: View {
    let v: Video
    var body: some View {
        ScrollView { VStack(alignment: .leading, spacing: 16) {
            YouTube(id: v.id).aspectRatio(16 / 9, contentMode: .fit)
            Text(v.baslik).font(.title2.bold())
            Link("YouTube'da aç", destination: URL(string: "https://www.youtube.com/watch?v=\(v.id)")!)
        }.padding().frame(maxWidth: 900) }.navigationBarTitleDisplayMode(.inline)
    }
}

/// YouTube'un kendi gömülü oynatıcısı. Video indirilmez, reklam ve oynatıcı düğmeleri değiştirilmez.
struct YouTube: UIViewRepresentable {
    let id: String
    func makeUIView(context: Context) -> WKWebView {
        let a = WKWebViewConfiguration(); a.allowsInlineMediaPlayback = true
        let w = WKWebView(frame: .zero, configuration: a); w.scrollView.isScrollEnabled = false; w.isOpaque = false; w.backgroundColor = .black
        w.loadHTMLString("<meta name=viewport content='width=device-width'><style>body{margin:0;background:#000}iframe{border:0;position:fixed;width:100%;height:100%}</style><iframe src='https://www.youtube-nocookie.com/embed/\(id)?playsinline=1' referrerpolicy='strict-origin-when-cross-origin' allow='encrypted-media; picture-in-picture; fullscreen' allowfullscreen></iframe>", baseURL: Depo.site)
        return w
    }
    func updateUIView(_ w: WKWebView, context: Context) {}
}

struct KayitSekme: View {
    @EnvironmentObject var depo: Depo
    var body: some View {
        NavigationStack {
            List {
                let k = depo.haberler.filter { depo.kayitli.contains($0.id) }
                ForEach(k) { h in NavigationLink { Yazi(h: h) } label: { Satir(h: h) } }
                if k.isEmpty { Text("Bir haberi açıp yer imi düğmesine bas, burada dursun. İnternet yokken de okuyabilirsin.").foregroundStyle(.secondary) }
            }.listStyle(.plain).navigationTitle("Kaydedilenler")
        }
    }
}

struct AyarSekme: View {
    @EnvironmentObject var depo: Depo
    @State private var sor = false
    var body: some View {
        NavigationStack {
            List {
                Section { VStack(spacing: 8) { Image("Logo").resizable().scaledToFit().frame(height: 150).accessibilityLabel("Real Bros logosu"); Text("Bağımsız taraftar yayını").font(.headline) }.frame(maxWidth: .infinity) }
                Section("Yardım ve gizlilik") {
                    Link("Gizlilik politikası", destination: URL(string: "https://realbrostv.com/gizlilik.html")!)
                    Link("Destek", destination: URL(string: "https://realbrostv.com/destek.html")!)
                    Link("E-posta: realbrostvofficial@gmail.com", destination: URL(string: "mailto:realbrostvofficial@gmail.com")!)
                }
                Section { Button("Telefondaki kayıtları sil", role: .destructive) { sor = true } } footer: { Text("Kaydettiğin haberler ve maç hatırlatmaları silinir. Hesap yoktur, bunlar bize gönderilmez.") }
                Section { Text("Real Bros TV, Real Madrid CF, LaLiga, NBA veya haberini aktardığımız kişi ve kurumların resmî uygulaması değildir.").font(.footnote)
                    Text("Sürüm \(Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "")").font(.footnote).foregroundStyle(.secondary) }
            }.navigationTitle("Bilgi").confirmationDialog("Kayıtlar silinsin mi?", isPresented: $sor, titleVisibility: .visible) { Button("Sil", role: .destructive) { depo.sil() } }
        }
    }
}
