import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import Slider from "@react-native-community/slider";
import {
  ACCESS_OPTIONS, DEFAULT_FILTERS, ENERGY_OPTIONS, HOURS_OPTIONS, MAX_MILES, MILES_STEP, RATING_OPTIONS,
  REVIEW_OPTIONS, SETTING_OPTIONS, WINDOW_OPTIONS, type SpaceFilters,
} from "../data/spaceFilters";
import { colors, font, spacing } from "../theme";
import { BottomSheet } from "./BottomSheet";
import { Button } from "./Button";
import { Chip } from "./Chip";

type ListKey = "types" | "energy" | "setting" | "reviews" | "ratings" | "windows" | "access";

/**
 * Filters for a list of spaces, in a slide-up sheet. Distance is a slider and
 * everything else is multi-select chips. The footer shows the live result count.
 */
export function SpaceFilterSheet({
  visible,
  filters,
  onChange,
  types,
  resultCount,
  onClose,
}: {
  visible: boolean;
  filters: SpaceFilters;
  onChange: (next: SpaceFilters) => void;
  /** Space types present in the list (e.g. Cafe, Park, Museum). */
  types: string[];
  resultCount: number;
  onClose: () => void;
}) {
  const toggle = <K extends ListKey>(key: K, value: SpaceFilters[K][number]) => {
    const list = filters[key] as string[];
    const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
    onChange({ ...filters, [key]: next });
  };
  const anyDistance = filters.maxMiles >= MAX_MILES;
  const milesLabel = `${filters.maxMiles} ${filters.maxMiles === 1 ? "mile" : "miles"}`;

  return (
    <BottomSheet
      visible={visible}
      title="Filters"
      onClose={onClose}
      footer={<>
        <Button label="Clear" variant="secondary" style={styles.footerButton} onPress={() => onChange(DEFAULT_FILTERS)} />
        <Button
          label={`Show ${resultCount} ${resultCount === 1 ? "result" : "results"}`}
          style={styles.footerButton}
          onPress={onClose}
        />
      </>}
    >
      <Group title="Distance" note={anyDistance ? "Any distance" : `Within ${milesLabel}`}>
        <Slider
          accessibilityLabel="Maximum distance"
          minimumValue={MILES_STEP}
          maximumValue={MAX_MILES}
          step={MILES_STEP}
          value={filters.maxMiles}
          onValueChange={(maxMiles) => onChange({ ...filters, maxMiles })}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={colors.border}
          thumbTintColor={colors.primary}
          style={styles.slider}
        />
        <View style={styles.sliderLabels}>
          <Text style={font.caption}>{MILES_STEP} miles</Text>
          <Text style={font.caption}>Any</Text>
        </View>
      </Group>

      {types.length > 0 && <Group title="Type of space">
        <Chips>{types.map((t) => <Chip key={t} label={t} selected={filters.types.includes(t)} onPress={() => toggle("types", t)} />)}</Chips>
      </Group>}

      <Group title="Atmosphere">
        <Chips>
          {ENERGY_OPTIONS.map(([id, label]) => <Chip key={id} label={label} selected={filters.energy.includes(id)} onPress={() => toggle("energy", id)} />)}
          {SETTING_OPTIONS.map(([id, label]) => <Chip key={id} label={label} selected={filters.setting.includes(id)} onPress={() => toggle("setting", id)} />)}
        </Chips>
      </Group>

      <Group title="Reviews from Spark users">
        <Chips>{REVIEW_OPTIONS.map(([id, label]) => <Chip key={id} label={label} selected={filters.reviews.includes(id)} onPress={() => toggle("reviews", id)} />)}</Chips>
      </Group>

      <Group title="Rating">
        <Chips>{RATING_OPTIONS.map(([id, label]) => <Chip key={id} label={label} selected={filters.ratings.includes(id)} onPress={() => toggle("ratings", id)} />)}</Chips>
      </Group>

      <Group title="Hours" note="Pick one">
        <Chips>{HOURS_OPTIONS.map(([id, label]) => <Chip key={id} label={label} selected={filters.hours === id}
          onPress={() => onChange({ ...filters, hours: id, windows: id === "custom" ? filters.windows : [] })} />)}</Chips>
        {filters.hours === "custom" && <>
          <Text style={font.caption}>Open during any of these:</Text>
          <Chips>{WINDOW_OPTIONS.map(([id, label]) => <Chip key={id} label={label} selected={filters.windows.includes(id)} onPress={() => toggle("windows", id)} />)}</Chips>
        </>}
      </Group>

      <Group title="Wifi">
        <Chips><Chip label="Free wifi" selected={filters.wifi} onPress={() => onChange({ ...filters, wifi: !filters.wifi })} /></Chips>
      </Group>

      <Group title="Accessibility" note="Shows spaces with every feature you pick">
        <Chips>{ACCESS_OPTIONS.map(([id, label]) => <Chip key={id} label={label} selected={filters.access.includes(id)} onPress={() => toggle("access", id)} />)}</Chips>
      </Group>
    </BottomSheet>
  );
}

function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <View style={styles.groupHeader}>
        <Text style={font.label} accessibilityRole="header">{title}</Text>
        {note ? <Text style={font.caption}>{note}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function Chips({ children }: { children: ReactNode }) {
  return <View style={styles.chips}>{children}</View>;
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  groupHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: spacing.sm },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  slider: { width: "100%", height: 40 },
  sliderLabels: { flexDirection: "row", justifyContent: "space-between", marginTop: -spacing.xs },
  footerButton: { flex: 1 },
});
