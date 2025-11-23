import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Dimensions,
  Animated,
  Easing,
  Modal,
  ScrollView,
  Image,
} from "react-native";
import Slider from "@react-native-community/slider";
import { Audio } from "expo-av";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

const { width: screenWidth } = Dimensions.get("window");

const App = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSound, setCurrentSound] = useState(null);
  const [currentSong, setCurrentSong] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [playbackPosition, setPlaybackPosition] = useState(0);
  const [playbackDuration, setPlaybackDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [activeSection, setActiveSection] = useState("home");

  const soundRef = useRef(null);
  const rotationAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-300)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // لیست آهنگ‌های محلی
  const songs = [
    {
      id: "1",
      title: "آهنگ ۱",
      artist: "جبار رحمتی",
      file: require("./assets/songs/song1.mp3"),
    },
    {
      id: "2",
      title: "آهنگ ۲",
      artist: "جبار رحتمی",
      file: require("./assets/songs/song2.mp3"),
    },
    {
      id: "3",
      title: "آهنگ ۳",
      artist: "جبار رحمتی",
      file: require("./assets/songs/song3.mp3"),
    },
    {
      id: "4",
      title: "آهنگ ۴",
      artist: "جبار رحمتی",
      file: require("./assets/songs/song4.mp3"),
    },
    {
      id: "5",
      title: "آهنگ ۵",
      artist: "جبار رحمتی",
      file: require("./assets/songs/song5.mp3"),
    },
    {
      id: "6",
      title: "آهنگ ۶",
      artist: "جبار رحمتی",
      file: require("./assets/songs/song6.mp3"),
    },
    {
      id: "7",
      title: "آهنگ ۷",
      artist: "جبار رحمتی",
      file: require("./assets/songs/song7.mp3"),
    },
    {
      id: "8",
      title: "آهنگ ۸",
      artist: "جبار رحمتی",
      file: require("./assets/songs/song8.mp3"),
    },
    {
      id: "9",
      title: "آهنگ ۹",
      artist: "جبار رحمتی",
      file: require("./assets/songs/song9.mp3"),
    },
    {
      id: "10",
      title: "آهنگ ۱۰",
      artist: "جبار رحمتی",
      file: require("./assets/songs/song10.mp3"),
    },
  ];

  // انیمیشن‌ها
  useEffect(() => {
    if (menuVisible) {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -300,
        duration: 300,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start();
    }
  }, [menuVisible]);

  useEffect(() => {
    if (isPlaying) {
      Animated.loop(
        Animated.timing(rotationAnim, {
          toValue: 1,
          duration: 8000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    } else {
      rotationAnim.stopAnimation();
    }
  }, [isPlaying]);

  const rotateInterpolate = rotationAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  // تابع برای تبدیل میلی‌ثانیه به فرمت دقیقه:ثانیه
  const formatTime = (milliseconds) => {
    if (!milliseconds) return "0:00";
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  // آپدیت وضعیت پخش
  const updatePlaybackStatus = (status) => {
    if (status.isLoaded && !isSeeking) {
      setPlaybackPosition(status.positionMillis);
      setPlaybackDuration(status.durationMillis || 0);

      if (status.didJustFinish) {
        setIsPlaying(false);
        playNextSong(currentSong.id);
      }
    }
  };

  const playSound = async (song) => {
    try {
      setIsLoading(true);

      if (currentSound) {
        await currentSound.unloadAsync();
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
        staysActiveInBackground: true,
      });

      const { sound } = await Audio.Sound.createAsync(
        song.file,
        { shouldPlay: true },
        updatePlaybackStatus
      );

      soundRef.current = sound;
      setCurrentSound(sound);
      setCurrentSong(song);
      setIsPlaying(true);

      sound.setOnPlaybackStatusUpdate(updatePlaybackStatus);
    } catch (error) {
      console.log("خطا در پخش آهنگ:", error);
      alert("خطا در پخش آهنگ. لطفا فایل صوتی را بررسی کنید.");
    } finally {
      setIsLoading(false);
    }
  };

  // تابع برای جستجو در آهنگ (seek)
  const onSeek = async (value) => {
    if (currentSound) {
      setIsSeeking(true);
      await currentSound.setPositionAsync(value);
      setPlaybackPosition(value);
      setIsSeeking(false);
    }
  };

  // تابع برای پخش خودکار آهنگ بعدی
  const playNextSong = (currentId) => {
    const currentIndex = songs.findIndex((song) => song.id === currentId);
    const nextIndex = (currentIndex + 1) % songs.length;
    playSound(songs[nextIndex]);
  };

  // تابع برای پخش آهنگ قبلی
  const playPreviousSong = () => {
    if (!currentSong) return;
    const currentIndex = songs.findIndex((song) => song.id === currentSong.id);
    const prevIndex = (currentIndex - 1 + songs.length) % songs.length;
    playSound(songs[prevIndex]);
  };

  const pauseSound = async () => {
    if (currentSound) {
      await currentSound.pauseAsync();
      setIsPlaying(false);
    }
  };

  const resumeSound = async () => {
    if (currentSound) {
      await currentSound.playAsync();
      setIsPlaying(true);
    }
  };

  const stopSound = async () => {
    if (currentSound) {
      await currentSound.stopAsync();
      await currentSound.unloadAsync();
      setCurrentSound(null);
      setCurrentSong(null);
      setIsPlaying(false);
      setPlaybackPosition(0);
      setPlaybackDuration(0);
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  };

  // محتوای بخش‌های مختلف
  const renderContent = () => {
    switch (activeSection) {
      case "about":
        return (
          <ScrollView style={styles.sectionContent}>
            <Text style={styles.sectionTitle}>درباره اپلیکیشن</Text>

            <Text style={styles.sectionText}>
              اپلیکیشن موسیقی استاد جبار رحمتی
              {"\n\n"}
              این برنامه برای حفظ و گسترش موسیقی اصیل محلی و آثار استاد جبار
              رحمتی ساخته شده است.
              {"\n\n"}
              ویژگی‌های برنامه:
              {"\n"}• پخش آهنگ‌های جبار رحتمی
              {"\n"}• طراحی ساده و کاربرپسند
              {"\n"}• قابلیت پخش آفلاین
              {"\n"}• کنترل‌های آسان پخش
            </Text>
          </ScrollView>
        );

      case "dedication":
        return (
          <ScrollView style={styles.sectionContent}>
            <Text style={styles.sectionTitle}>تقدیم به احمد ابراهیمی</Text>

            <View style={styles.dedicationCard}>
              {/* جایگزین کردن آیکون با عکس */}
              <View style={styles.imageContainer}>
                <Image
                  source={require("./assets/images/ahmad.jpg")} // مسیر عکس احمد
                  style={styles.dedicationImage}
                  resizeMode="cover"
                />
              </View>

              <Text style={styles.dedicationTitle}>احمد</Text>

              <Text style={styles.dedicationText}>
                این برنامه رو برای مامای عزیزم احمد ساختم
                {"\n\n"}
                چون همیشه دوست داره به آهنگ‌های استاد جبار رحمتی گوش بده
                {"\n\n"}
                امیدوارم از این برنامه لذت ببری
              </Text>

              <View style={styles.signature}>
                <Text style={styles.signatureText}>
                  با محبت،
                  {"\n"}
                  محمد منصور عظیمی
                </Text>
              </View>
            </View>
          </ScrollView>
        );

      case "contact":
        return (
          <ScrollView style={styles.sectionContent}>
            <Text style={styles.sectionTitle}>تماس با ما</Text>

            <View style={styles.contactItem}>
              <Ionicons name="mail" size={24} color="#4ECDC4" />
              <Text style={styles.contactText}>
                Email: mansorazimi17@gmai.com
              </Text>
            </View>
            <View style={styles.contactItem}>
              <Ionicons name="call" size={24} color="#4ECDC4" />
              <Text style={styles.contactText}>Phone: +93 792 821 795</Text>
            </View>
            <View style={styles.contactItem}>
              <Ionicons name="location" size={24} color="#4ECDC4" />
              <Text style={styles.contactText}>Address: بادغیس, افغانستان</Text>
            </View>
          </ScrollView>
        );

      default:
        return (
          <View style={styles.homeContent}>
            <FlatList
              data={songs}
              renderItem={renderSongItem}
              keyExtractor={(item) => item.id}
              style={styles.list}
              showsVerticalScrollIndicator={false}
            />
          </View>
        );
    }
  };

  const renderSongItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.songItem,
        currentSong?.id === item.id && styles.activeSongItem,
      ]}
      onPress={() => playSound(item)}
      disabled={isLoading}
    >
      <View style={styles.songNumber}>
        <Text style={styles.songNumberText}>{item.id}</Text>
      </View>

      <View style={styles.songInfo}>
        <Text style={styles.songTitle}>{item.title}</Text>
        <Text style={styles.artistName}>{item.artist}</Text>
      </View>

      {isLoading && currentSong?.id === item.id ? (
        <ActivityIndicator size="small" color="#4ECDC4" />
      ) : (
        <View style={styles.playButton}>
          <Ionicons name="play" size={20} color="white" />
        </View>
      )}
    </TouchableOpacity>
  );

  // محاسبه درصد پیشرفت
  const progressPercentage =
    playbackDuration > 0 ? (playbackPosition / playbackDuration) * 100 : 0;

  return (
    <LinearGradient
      colors={["#0F2027", "#203A43", "#2C5364"]}
      style={styles.container}
    >
      {/* هدر ساده و زیبا */}
      <View style={styles.mainHeader}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => setMenuVisible(true)}
        >
          <Ionicons name="menu" size={24} color="white" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>جبار رحمتی</Text>
          <Text style={styles.headerSubtitle}>موسیقی افغانستان</Text>
        </View>

        <View style={styles.placeholder} />
      </View>

      {/* منوی ساده و زیبا */}
      <Modal
        visible={menuVisible}
        transparent={true}
        animationType="none"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.menuOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <Animated.View
            style={[
              styles.menuContainer,
              { transform: [{ translateX: slideAnim }] },
            ]}
          >
            <View style={styles.menuHeader}>
              <Text style={styles.menuTitle}>منو</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setMenuVisible(false)}
              >
                <Ionicons name="close" size={22} color="white" />
              </TouchableOpacity>
            </View>

            <View style={styles.menuItems}>
              <TouchableOpacity
                style={[
                  styles.menuItem,
                  activeSection === "home" && styles.activeMenuItem,
                ]}
                onPress={() => {
                  setActiveSection("home");
                  setMenuVisible(false);
                }}
              >
                <Ionicons name="musical-notes" size={20} color="white" />
                <Text style={styles.menuItemText}>آهنگ‌ها</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.menuItem,
                  activeSection === "dedication" && styles.activeMenuItem,
                ]}
                onPress={() => {
                  setActiveSection("dedication");
                  setMenuVisible(false);
                }}
              >
                <Ionicons name="person" size={20} color="#FF6B6B" />
                <Text style={styles.menuItemText}>تقدیم به احمد</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.menuItem,
                  activeSection === "about" && styles.activeMenuItem,
                ]}
                onPress={() => {
                  setActiveSection("about");
                  setMenuVisible(false);
                }}
              >
                <Ionicons name="information" size={20} color="white" />
                <Text style={styles.menuItemText}>درباره</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.menuItem,
                  activeSection === "contact" && styles.activeMenuItem,
                ]}
                onPress={() => {
                  setActiveSection("contact");
                  setMenuVisible(false);
                }}
              >
                <Ionicons name="call" size={20} color="white" />
                <Text style={styles.menuItemText}>تماس</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.menuFooter}>
              <Text style={styles.menuFooterText}>برای احمد</Text>
            </View>
          </Animated.View>
        </TouchableOpacity>
      </Modal>

      {/* محتوای اصلی */}
      <View style={styles.content}>{renderContent()}</View>

      {/* پلیر حرفه‌ای و زیبا */}
      {currentSong && activeSection === "home" && (
        <Animated.View style={[styles.player, { opacity: fadeAnim }]}>
          <LinearGradient
            colors={["rgba(255,255,255,0.15)", "rgba(255,255,255,0.08)"]}
            style={styles.playerGradient}
          >
            {/* صفحه گردان مدرن */}
            <View style={styles.vinylContainer}>
              <Animated.View
                style={[
                  styles.vinyl,
                  {
                    transform: [{ rotate: rotateInterpolate }],
                  },
                ]}
              >
                <View style={styles.vinylRing}>
                  <View style={styles.vinylCenter}>
                    <View style={styles.vinylInner} />
                  </View>
                </View>
              </Animated.View>

              {/* موج‌های صوتی */}
              <View style={styles.waveContainer}>
                {[1, 2, 3].map((item) => (
                  <View
                    key={item}
                    style={[styles.wave, isPlaying && styles.waveActive]}
                  />
                ))}
              </View>
            </View>

            {/* اطلاعات آهنگ */}
            <View style={styles.songInfoContainer}>
              <Text style={styles.currentSongTitle}>{currentSong.title}</Text>
              <Text style={styles.currentArtist}>{currentSong.artist}</Text>
            </View>

            {/* اسلایدر حرفه‌ای برای جستجو */}
            <View style={styles.sliderContainer}>
              <Text style={styles.timeText}>
                {formatTime(playbackPosition)}
              </Text>

              <Slider
                style={styles.slider}
                value={playbackPosition}
                minimumValue={0}
                maximumValue={playbackDuration}
                onValueChange={onSeek}
                minimumTrackTintColor="#4ECDC4"
                maximumTrackTintColor="rgba(255,255,255,0.3)"
                thumbTintColor="#4ECDC4"
                thumbStyle={styles.sliderThumb}
              />

              <Text style={styles.timeText}>
                {formatTime(playbackDuration)}
              </Text>
            </View>

            {/* نوار پیشرفت */}
            <View style={styles.progressContainer}>
              <View style={styles.progressBarContainer}>
                <View
                  style={[
                    styles.progressBar,
                    { width: `${progressPercentage}%` },
                  ]}
                />
                <View style={styles.progressDots}>
                  {[0, 25, 50, 75, 100].map((percent) => (
                    <View
                      key={percent}
                      style={[
                        styles.progressDot,
                        progressPercentage >= percent &&
                          styles.progressDotActive,
                      ]}
                    />
                  ))}
                </View>
              </View>
            </View>

            {/* کنترل‌های حرفه‌ای */}
            <View style={styles.controls}>
              <TouchableOpacity
                style={styles.controlButton}
                onPress={playPreviousSong}
              >
                <Ionicons name="play-skip-back" size={26} color="white" />
              </TouchableOpacity>

              {isPlaying ? (
                <TouchableOpacity
                  style={[styles.controlButton, styles.pauseButton]}
                  onPress={pauseSound}
                >
                  <Ionicons name="pause" size={28} color="white" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.controlButton, styles.playButton]}
                  onPress={resumeSound}
                >
                  <Ionicons name="play" size={28} color="white" />
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.controlButton}
                onPress={() => playNextSong(currentSong.id)}
              >
                <Ionicons name="play-skip-forward" size={26} color="white" />
              </TouchableOpacity>
            </View>

            {/* دکمه توقف */}
            <TouchableOpacity style={styles.stopButton} onPress={stopSound}>
              <Ionicons name="stop" size={20} color="white" />
              <Text style={styles.stopButtonText}>توقف</Text>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },
  // هدر ساده و زیبا
  mainHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
    marginBottom: 10,
  },
  menuButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  headerCenter: {
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "white",
    letterSpacing: 1,
  },
  headerSubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    marginTop: 2,
  },
  placeholder: {
    width: 40,
  },
  // منوی ساده
  menuOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  menuContainer: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: 260,
    backgroundColor: "#1a1a2e",
    borderLeftWidth: 1,
    borderLeftColor: "rgba(255,255,255,0.15)",
  },
  menuHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
  },
  menuTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
  },
  closeButton: {
    padding: 4,
  },
  menuItems: {
    padding: 10,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginVertical: 4,
  },
  activeMenuItem: {
    backgroundColor: "rgba(78, 205, 196, 0.2)",
    borderRightWidth: 3,
    borderRightColor: "#4ECDC4",
  },
  menuItemText: {
    color: "white",
    fontSize: 16,
    marginRight: 12,
    fontWeight: "500",
  },
  menuFooter: {
    position: "absolute",
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  menuFooterText: {
    color: "#FF6B6B",
    fontSize: 12,
  },
  // محتوای اصلی
  content: {
    flex: 1,
  },
  homeContent: {
    flex: 1,
  },
  sectionContent: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    marginBottom: 25,
  },
  sectionText: {
    fontSize: 16,
    color: "rgba(255,255,255,0.9)",
    lineHeight: 26,
    textAlign: "right",
  },
  // بخش تقدیم
  dedicationCard: {
    backgroundColor: "rgba(255,255,255,0.08)",
    padding: 25,
    borderRadius: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  imageContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: "hidden",
    marginBottom: 20,
    borderWidth: 3,
    borderColor: "#FF6B6B",
  },
  dedicationImage: {
    width: "100%",
    height: "100%",
  },
  dedicationTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FF6B6B",
    textAlign: "center",
    marginBottom: 20,
  },
  dedicationText: {
    fontSize: 16,
    color: "rgba(255,255,255,0.9)",
    lineHeight: 26,
    textAlign: "center",
    marginBottom: 20,
  },
  signature: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.2)",
    width: "100%",
    alignItems: "center",
  },
  signatureText: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
    fontStyle: "italic",
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  contactText: {
    color: "white",
    fontSize: 15,
    marginRight: 12,
    flex: 1,
  },
  // لیست آهنگ‌ها
  list: {
    flex: 1,
    marginBottom: 10,
  },
  songItem: {
    backgroundColor: "rgba(255,255,255,0.08)",
    padding: 16,
    marginHorizontal: 20,
    marginVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    flexDirection: "row",
    alignItems: "center",
  },
  activeSongItem: {
    backgroundColor: "rgba(78, 205, 196, 0.15)",
    borderColor: "#4ECDC4",
  },
  songNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },
  songNumberText: {
    color: "white",
    fontSize: 14,
    fontWeight: "bold",
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
    textAlign: "right",
    marginBottom: 4,
  },
  artistName: {
    fontSize: 13,
    color: "rgba(255,255,255,0.7)",
    textAlign: "right",
  },
  playButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#4ECDC4",
    justifyContent: "center",
    alignItems: "center",
  },
  // پلیر حرفه‌ای
  player: {
    margin: 15,
    borderRadius: 20,
    overflow: "hidden",
  },
  playerGradient: {
    padding: 25,
  },
  vinylContainer: {
    alignItems: "center",
    marginBottom: 25,
    position: "relative",
  },
  vinyl: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "#2a2a2a",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 8,
    borderColor: "#444",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 15,
  },
  vinylRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#333",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 6,
    borderColor: "#555",
  },
  vinylCenter: {
    width: 25,
    height: 25,
    borderRadius: 12.5,
    backgroundColor: "#4ECDC4",
    justifyContent: "center",
    alignItems: "center",
  },
  vinylInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "white",
  },
  waveContainer: {
    position: "absolute",
    bottom: -20,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  wave: {
    width: 3,
    height: 8,
    backgroundColor: "rgba(255,255,255,0.4)",
    borderRadius: 2,
  },
  waveActive: {
    backgroundColor: "#4ECDC4",
    height: 16,
  },
  songInfoContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  currentSongTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
    marginBottom: 6,
  },
  currentArtist: {
    fontSize: 15,
    textAlign: "center",
    color: "rgba(255,255,255,0.8)",
  },
  // اسلایدر جستجو
  sliderContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  timeText: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    minWidth: 40,
    fontWeight: "600",
  },
  slider: {
    flex: 1,
    height: 40,
    marginHorizontal: 10,
  },
  sliderThumb: {
    shadowColor: "#4ECDC4",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  // نوار پیشرفت
  progressContainer: {
    marginBottom: 20,
  },
  progressBarContainer: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 3,
    overflow: "hidden",
    position: "relative",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#4ECDC4",
    borderRadius: 3,
  },
  progressDots: {
    position: "absolute",
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    height: "100%",
    alignItems: "center",
    paddingHorizontal: 2,
  },
  progressDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  progressDotActive: {
    backgroundColor: "white",
  },
  // کنترل‌ها
  controls: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 25,
    marginBottom: 20,
  },
  controlButton: {
    padding: 14,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  playButton: {
    backgroundColor: "#4ECDC4",
    padding: 18,
    shadowColor: "#4ECDC4",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  pauseButton: {
    backgroundColor: "#FF6B6B",
    padding: 18,
    shadowColor: "#FF6B6B",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  stopButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    alignSelf: "center",
  },
  stopButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "500",
    marginRight: 6,
  },
});

export default App;
