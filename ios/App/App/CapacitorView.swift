import SwiftUI
import Capacitor
import CoreLocation

@objc(IrisRunLocationPlugin)
public class IrisRunLocationPlugin: CAPPlugin, CAPBridgedPlugin, CLLocationManagerDelegate {
    public let identifier = "IrisRunLocationPlugin"
    public let jsName = "IrisRunLocation"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "pause", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "resume", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getStats", returnType: CAPPluginReturnPromise),
    ]

    private var locationManager: CLLocationManager?
    private var isTracking = false
    private var isPaused = false
    private var maxSpeedKmh: Double = 25.0
    private var distanceKm: Double = 0.0
    private var currentSpeedKmh: Double = 0.0
    private var speedWarning = false
    private var lastLocation: CLLocation?
    private var accumSec: TimeInterval = 0
    private var segmentStart: Date?

    private func ensureManager() -> CLLocationManager {
        if let mgr = locationManager { return mgr }
        let mgr = CLLocationManager()
        mgr.delegate = self
        mgr.desiredAccuracy = kCLLocationAccuracyBest
        mgr.activityType = .fitness
        mgr.distanceFilter = 4.0
        mgr.pausesLocationUpdatesAutomatically = false
        mgr.allowsBackgroundLocationUpdates = true
        mgr.showsBackgroundLocationIndicator = true
        locationManager = mgr
        return mgr
    }

    private func totalElapsedSec() -> Int {
        var total = accumSec
        if isTracking && !isPaused, let start = segmentStart {
            total += Date().timeIntervalSince(start)
        }
        return max(0, Int(total.rounded()))
    }

    private func buildPayload() -> [String: Any] {
        return [
            "isTracking": isTracking,
            "isPaused": isPaused,
            "distanceKm": (distanceKm * 1000).rounded() / 1000,
            "elapsedSec": totalElapsedSec(),
            "speedKmh": (currentSpeedKmh * 10).rounded() / 10,
            "speedWarning": speedWarning,
        ]
    }

    @objc func start(_ call: CAPPluginCall) {
        let speedCap = call.getDouble("maxSpeedKmh") ?? 25.0
        let reset = call.getBool("reset") ?? false
        DispatchQueue.main.async {
            self.maxSpeedKmh = speedCap
            if reset || !self.isTracking {
                self.distanceKm = call.getDouble("initialDistanceKm") ?? 0.0
                self.accumSec = TimeInterval(call.getInt("initialElapsedSec") ?? 0)
                self.lastLocation = nil
                self.speedWarning = false
                self.currentSpeedKmh = 0.0
            }

            let mgr = self.ensureManager()
            let status = mgr.authorizationStatus
            if status == .notDetermined {
                mgr.requestWhenInUseAuthorization()
            } else if status == .authorizedWhenInUse {
                mgr.requestAlwaysAuthorization()
            }

            self.isTracking = true
            self.isPaused = false
            self.segmentStart = Date()
            mgr.allowsBackgroundLocationUpdates = true
            mgr.startUpdatingLocation()
            call.resolve(self.buildPayload())
        }
    }

    @objc func pause(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if self.isTracking && !self.isPaused {
                if let start = self.segmentStart {
                    self.accumSec += Date().timeIntervalSince(start)
                }
                self.segmentStart = nil
                self.isPaused = true
                self.lastLocation = nil
            }
            call.resolve(self.buildPayload())
        }
    }

    @objc func resume(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if self.isTracking && self.isPaused {
                self.isPaused = false
                self.segmentStart = Date()
                self.lastLocation = nil
                self.ensureManager().startUpdatingLocation()
            }
            call.resolve(self.buildPayload())
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let finalPayload = self.buildPayload()
            self.locationManager?.stopUpdatingLocation()
            self.locationManager?.allowsBackgroundLocationUpdates = false
            self.isTracking = false
            self.isPaused = false
            self.lastLocation = nil
            self.segmentStart = nil
            self.accumSec = 0
            self.distanceKm = 0
            self.currentSpeedKmh = 0
            self.speedWarning = false
            call.resolve(finalPayload)
        }
    }

    @objc func getStats(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            call.resolve(self.buildPayload())
        }
    }

    public func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard isTracking && !isPaused else { return }
        for loc in locations {
            if loc.horizontalAccuracy < 0 || loc.horizontalAccuracy > 55 { continue }
            if let prev = lastLocation {
                let dt = max(0.5, loc.timestamp.timeIntervalSince(prev.timestamp))
                let deltaMeters = loc.distance(from: prev)
                let deltaKm = deltaMeters / 1000.0
                let calcKmh = loc.speed >= 0 ? loc.speed * 3.6 : (deltaKm / dt) * 3600.0
                currentSpeedKmh = calcKmh

                if calcKmh > maxSpeedKmh || deltaKm > 0.35 {
                    speedWarning = true
                    lastLocation = loc
                    notifyListeners("locationUpdate", data: buildPayload())
                    continue
                }
                speedWarning = false
                if deltaMeters >= 4.0 {
                    distanceKm += deltaKm
                    lastLocation = loc
                    notifyListeners("locationUpdate", data: buildPayload())
                }
            } else {
                lastLocation = loc
            }
        }
    }

    public func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        if isTracking && !isPaused {
            let status = manager.authorizationStatus
            if status == .authorizedWhenInUse || status == .authorizedAlways {
                manager.startUpdatingLocation()
            }
        }
    }
}

public class IrisBridgeViewController: CAPBridgeViewController {
    open override func capacitorDidLoad() {
        bridge?.registerPluginInstance(IrisRunLocationPlugin())
    }
}

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        IrisBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
