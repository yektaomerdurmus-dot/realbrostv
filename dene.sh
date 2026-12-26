mkdir -p ekran
s(){ adb exec-out screencap -p > "ekran/$1.png"; adb shell dumpsys window | grep mCurrentFocus | tee -a ekran/odak.txt; }
adb install -r tv/build/outputs/apk/debug/tv-debug.apk | tee ekran/kur.txt
adb shell cmd package query-activities -a android.intent.action.MAIN -c android.intent.category.LEANBACK_LAUNCHER com.realbrostv.app | grep -m2 -E "name|packageName" | tee -a ekran/kur.txt
adb logcat -c
adb shell am start -W -n com.realbrostv.app/com.realbrostv.tv.AnaEkran | tee -a ekran/kur.txt
sleep 25; s 1_acilis
adb shell input keyevent 22; sleep 2; s 2_kart
adb shell input keyevent 23; sleep 5; s 3_haber
adb shell input keyevent 4; sleep 2; adb shell input keyevent 4; sleep 2; s 4_menu
for i in 1 2 3 4 5 6 7; do adb shell input keyevent 20; sleep 1; done; sleep 2; s 5_maclar
adb shell input keyevent 20; sleep 5; s 6_videolar
adb shell input keyevent 4; sleep 3; s 7_cikis
adb logcat -d | grep -iE "FATAL|AndroidRuntime|realbros|chromium.*(ERR|error)" | tail -60 > ekran/log.txt
true
