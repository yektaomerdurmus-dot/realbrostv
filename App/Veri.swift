import Foundation
import JavaScriptCore
import SwiftUI
import UserNotifications

struct Kaynak: Decodable, Hashable { var ad: String?; var url: String? }

struct Haber: Decodable, Identifiable, Hashable {
    var id: String
    var kategori: String?
    var tarih: String?
    var baslik: String
    var ozet: String?
    var yazar: String?
    var metin: [String]?
    var kaynak: Kaynak?
    var kaynak2: Kaynak?
    var kaynak3: Kaynak?
    var buton: Kaynak?
    var video: String?
    var gorsel: String?
    var iddia: Bool?
    var fotoKredi: String?

    var videoId: String? {
        guard let v = video, let r = v.range(of: #"(?<=v=|youtu\.be/|shorts/|embed/)[\w-]{11}"#, options: .regularExpression) else { return nil }
        return String(v[r])
    }
    var resim: URL? {
        if let g = gorsel, !g.isEmpty { return URL(string: g, relativeTo: Depo.site) }
        if let v = videoId { return URL(string: "https://i.ytimg.com/vi/\(v)/hqdefault.jpg") }
        return URL(string: "img/k_\(id).jpg", relativeTo: Depo.site)
    }
    var adres: URL { URL(string: "haber/\(id).html", relativeTo: Depo.site)!.absoluteURL }
    var kaynaklar: [Kaynak] { [kaynak, kaynak2, kaynak3].compactMap { $0 }.filter { !($0.url ?? "").isEmpty } }
    var gun: String {
        let o = DateFormatter(); o.locale = Locale(identifier: "en_US_POSIX"); o.dateFormat = "yyyy-MM-dd"
        guard let t = tarih, let d = o.date(from: t) else { return tarih ?? "" }
        let y = DateFormatter(); y.locale = Locale(identifier: "tr_TR"); y.dateFormat = "d MMMM yyyy"
        return y.string(from: d)
    }
}

struct Mac: Decodable, Identifiable, Hashable {
    var mac: String; var tur: String; var yer: String?; var bas: String; var saatBelli: Bool?
    var id: String { mac + bas }
    var tarih: Date { ISO8601DateFormatter().date(from: bas) ?? .distantPast }
    var saatVar: Bool { saatBelli != false }
    func saat(_ bolge: String) -> String { yaz("HH:mm", bolge) }
    var gun: String { yaz("d MMMM EEEE", "Europe/Istanbul") }
    private func yaz(_ b: String, _ z: String) -> String {
        let f = DateFormatter(); f.locale = Locale(identifier: "tr_TR"); f.timeZone = TimeZone(identifier: z); f.dateFormat = b
        return f.string(from: tarih)
    }
}

struct Video: Decodable, Identifiable, Hashable { var id: String; var baslik: String; var sure: String? }
struct Bolum: Decodable, Identifiable { var k: String; var ad: String; var alt: String?; var v: [Video]; var id: String { k } }

/// Haberler sitedeki aynı dosyalardan gelir. İnternet yoksa son kaydedilen, o da yoksa uygulamadaki kopya kullanılır.
@MainActor final class Depo: ObservableObject {
    nonisolated static let site = URL(string: "https://realbrostv.com/")!
    @Published var haberler: [Haber] = []
    @Published var futbol: [Mac] = []
    @Published var nba: [Mac] = []
    @Published var bolumler: [Bolum] = []
    @Published var cevrimdisi = false
    @Published var kayitli: Set<String> { didSet { UserDefaults.standard.set(Array(kayitli), forKey: "kayitli") } }
    @Published var hatirlat: Set<String> = []

    init() {
        kayitli = Set(UserDefaults.standard.stringArray(forKey: "kayitli") ?? [])
        for d in ["haberler", "arsiv", "maclar", "videolar"] { if let m = yerel(d) { isle(d, m) } }
    }

    private static func dosya(_ ad: String) -> URL {
        let k = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        try? FileManager.default.createDirectory(at: k, withIntermediateDirectories: true)
        return k.appendingPathComponent(ad + ".js")
    }
    private func yerel(_ ad: String) -> String? {
        if let s = try? String(contentsOf: Self.dosya(ad), encoding: .utf8) { return s }
        return Bundle.main.url(forResource: ad, withExtension: "js").flatMap { try? String(contentsOf: $0, encoding: .utf8) }
    }
    private func oku<T: Decodable>(_ metin: String, _ ad: String) -> [T]? {
        guard let c = JSContext() else { return nil }
        c.evaluateScript("var window={};" + metin)
        guard let s = c.evaluateScript("JSON.stringify(window.\(ad)||null)")?.toString(), let d = s.data(using: .utf8) else { return nil }
        return try? JSONDecoder().decode([T].self, from: d)
    }
    private var yeni: [Haber] = [], arsiv: [Haber] = []

    @discardableResult private func isle(_ ad: String, _ m: String) -> Bool {
        switch ad {
        case "haberler": guard let x: [Haber] = oku(m, "HABERLER") else { return false }; yeni = x
        case "arsiv": guard let x: [Haber] = oku(m, "ARSIV") else { return false }; arsiv = x
        case "maclar":
            guard let x: [Mac] = oku(m, "MACLAR") else { return false }
            let sinir = Date().addingTimeInterval(-3 * 3600)
            futbol = x.filter { $0.tarih > sinir }
            nba = (oku(m, "MACLAR_NBA") ?? []).filter { (n: Mac) in n.tarih > sinir }
        default: guard let x: [Bolum] = oku(m, "VIDEOLAR") else { return false }; bolumler = x
        }
        haberler = yeni + arsiv
        return true
    }

    func yenile() async {
        var hata = false
        for ad in ["haberler", "maclar", "videolar", "arsiv"] {
            var i = URLRequest(url: Self.site.appendingPathComponent(ad + ".js"), cachePolicy: .reloadRevalidatingCacheData, timeoutInterval: 15)
            i.setValue("RealBrosTV-iOS", forHTTPHeaderField: "User-Agent")
            if let (d, r) = try? await URLSession.shared.data(for: i), (r as? HTTPURLResponse)?.statusCode == 200,
               let m = String(data: d, encoding: .utf8), isle(ad, m) {
                try? m.write(to: Self.dosya(ad), atomically: true, encoding: .utf8)
            } else { hata = true }
        }
        cevrimdisi = hata
        await hatirlatmaOku()
    }

    func kaydet(_ h: Haber) { if kayitli.contains(h.id) { kayitli.remove(h.id) } else { kayitli.insert(h.id) } }

    func hatirlatmaOku() async {
        hatirlat = Set(await UNUserNotificationCenter.current().pendingNotificationRequests().map(\.identifier))
    }
    /// Bildirim izni yalnızca kullanıcı bir maç için zile basınca istenir. false: izin verilmedi.
    func hatirlatmaDegistir(_ m: Mac) async -> Bool {
        let n = UNUserNotificationCenter.current()
        if hatirlat.contains(m.id) {
            n.removePendingNotificationRequests(withIdentifiers: [m.id]); hatirlat.remove(m.id); return true
        }
        guard (try? await n.requestAuthorization(options: [.alert, .sound])) == true else { return false }
        let i = UNMutableNotificationContent(); i.title = m.mac; i.body = "Maç 30 dakika sonra başlıyor."; i.sound = .default
        let z = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: m.tarih.addingTimeInterval(-1800))
        try? await n.add(UNNotificationRequest(identifier: m.id, content: i, trigger: UNCalendarNotificationTrigger(dateMatching: z, repeats: false)))
        hatirlat.insert(m.id); return true
    }

    func sil() {
        for a in ["haberler", "arsiv", "maclar", "videolar"] { try? FileManager.default.removeItem(at: Self.dosya(a)) }
        UNUserNotificationCenter.current().removeAllPendingNotificationRequests()
        kayitli = []; hatirlat = []
        URLCache.shared.removeAllCachedResponses()
    }
}
