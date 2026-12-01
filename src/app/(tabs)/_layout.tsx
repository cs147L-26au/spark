import { Tabs } from "expo-router";
import { StyleSheet, View, type ColorValue } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { colors, shadow } from "../../theme";
import { Icon, type IconName } from "../../components/Icon";
import { TAB_BAR, TAB_BAR_HEIGHT, useTabBarBottomOffset } from "../../components/tabBarLayout";
import { TabBarVisibilityProvider, useTabBarVisibility } from "../../components/TabBarVisibility";

function TabIcon({ name, color }: { name: IconName; color: ColorValue }) {
  return <Icon name={name} color={String(color)} />;
}

/**
 * The tab bar's background: a very light dark gradient rising from the bottom
 * of the screen, with the white rounded card floating on top of it.
 */
function FloatingBarBackground({ bottomOffset }: { bottomOffset: number }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="tabFade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#000000" stopOpacity={0} />
            <Stop offset="1" stopColor="#000000" stopOpacity={0.12} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#tabFade)" />
      </Svg>
      <View style={[styles.card, { bottom: bottomOffset }]} />
    </View>
  );
}

function TabsNavigator() {
  const bottomOffset = useTabBarBottomOffset();
  const { hidden, setVisible } = useTabBarVisibility();

  // The bar is a full-width transparent strip (gradient + card drawn by
  // tabBarBackground); padding lines the tab items up inside the card.
  const totalHeight = TAB_BAR.fadeAbove + TAB_BAR_HEIGHT + bottomOffset;
  const translateY = hidden.interpolate({ inputRange: [0, 1], outputRange: [0, totalHeight] });

  return (
    <Tabs
      screenListeners={{ focus: () => setVisible(true) }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          position: "absolute",
          bottom: 0,
          height: totalHeight,
          paddingTop: TAB_BAR.fadeAbove + TAB_BAR.paddingTop,
          paddingBottom: bottomOffset + TAB_BAR.paddingBottom,
          paddingHorizontal: TAB_BAR.sideMargin,
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
          transform: [{ translateY }],
        },
        tabBarBackground: () => <FloatingBarBackground bottomOffset={bottomOffset} />,
        tabBarItemStyle: { height: TAB_BAR.itemHeight, justifyContent: "center", alignItems: "center" },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <TabIcon name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="groups"
        options={{
          title: "My Groups",
          tabBarIcon: ({ color }) => <TabIcon name="calendar" color={color} />,
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: "Discover",
          tabBarIcon: ({ color }) => <TabIcon name="sparkle" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) => <TabIcon name="profile" color={color} />,
        }}
      />
      {/* Favorites is still a route, just not a tab. */}
      <Tabs.Screen name="favorites" options={{ href: null }} />
    </Tabs>
  );
}

export default function TabsLayout() {
  return (
    <TabBarVisibilityProvider>
      <TabsNavigator />
    </TabBarVisibilityProvider>
  );
}

const styles = StyleSheet.create({
  card: {
    position: "absolute",
    left: TAB_BAR.sideMargin,
    right: TAB_BAR.sideMargin,
    height: TAB_BAR_HEIGHT,
    borderRadius: TAB_BAR.radius,
    backgroundColor: colors.card,
    ...shadow.card,
    shadowOpacity: 0.12,
    elevation: 8,
  },
});
