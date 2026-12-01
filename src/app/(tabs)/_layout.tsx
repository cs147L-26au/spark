import { Tabs } from "expo-router";
import { StyleSheet, Text, View, type ColorValue } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { colors, shadow } from "../../theme";
import { Icon, type IconName } from "../../components/Icon";
import { TAB_BAR, TAB_BAR_HEIGHT, useTabBarBottomOffset } from "../../components/tabBarLayout";
import { TabBarVisibilityProvider, useTabBarVisibility } from "../../components/TabBarVisibility";

// One tab = icon + label in a single centered block.
const ICON_SIZE = 24;
const LABEL_GAP = 2;
const LABEL_LINE = 14;
const TAB_CONTENT = ICON_SIZE + LABEL_GAP + LABEL_LINE;
// Extra inset inside the bar on each side: narrows every tab by 5px, so the
// gap between neighboring icons shrinks by 5px.
const TAB_ROW_INSET = 10;

/**
 * Tab icon + label as one block. Solid icon in the primary color on the current
 * tab, outline otherwise. (React Navigation renders an active and an inactive
 * copy and cross-fades them, so `focused` here picks the copy's look.)
 */
function TabItem({
  name,
  label,
  color,
  focused,
}: {
  name: IconName;
  label: string;
  color: ColorValue;
  focused: boolean;
}) {
  return (
    <View style={styles.item}>
      <Icon name={name} size={ICON_SIZE} color={String(color)} filled={focused} />
      <Text style={[styles.label, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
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
          paddingHorizontal: TAB_BAR.sideMargin + TAB_ROW_INSET,
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
          transform: [{ translateY }],
        },
        tabBarBackground: () => <FloatingBarBackground bottomOffset={bottomOffset} />,
        // Built-in label off: our TabItem draws icon + label together, centered
        // in the item (no default padding, icon slot sized to the block).
        tabBarShowLabel: false,
        tabBarItemStyle: { height: TAB_BAR.itemHeight, padding: 0, justifyContent: "center", alignItems: "center" },
        tabBarIconStyle: { width: "100%", height: TAB_CONTENT },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => <TabItem name="home" label="Home" color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="groups"
        options={{
          title: "My Groups",
          tabBarIcon: ({ color, focused }) => <TabItem name="calendar" label="My Groups" color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: "Discover",
          tabBarIcon: ({ color, focused }) => <TabItem name="sparkle" label="Discover" color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => <TabItem name="profile" label="Profile" color={color} focused={focused} />,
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
  item: { height: TAB_CONTENT, alignItems: "center", justifyContent: "center", gap: LABEL_GAP },
  label: { fontSize: 11, lineHeight: LABEL_LINE, fontWeight: "600" },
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
