import Constants from 'expo-constants';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandLogo } from '@/components/branding/brand-logo';
import { TextButton } from '@/components/ui/text-button';
import { WebContentContainer } from '@/components/ui/web-content-container';
import { colors, radius, spacing, typography } from '@/theme/tokens';

export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const version = Constants.expoConfig?.version;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + spacing.xxl }]}>
      <WebContentContainer maxWidth={560} style={styles.content}>
        <View style={styles.intro}>
          <BrandLogo width={160} />
          {version ? <Text style={styles.version}>Version {version}</Text> : null}
          <Text style={styles.description}>
            myNews rassemble des actualités récentes selon vos centres d’intérêt, dans un espace de lecture personnalisé.
          </Text>
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Votre expérience</Text>
          <Text style={styles.body}>
            Choisissez vos langues de lecture, vos thèmes et, si vous le souhaitez, des mots-clés. Modifiez vos préférences quand vous le voulez depuis votre profil.
          </Text>
          <Text style={styles.body}>
            Consultez les articles sur leur site d’origine, enregistrez vos favoris et marquez-les comme lus ou non lus à votre rythme.
          </Text>
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Votre fil d’actualités</Text>
          <Text style={styles.body}>
            Le fil présente les actualités publiées au cours des sept derniers jours. Les articles sont fournis par TheNewsAPI et apparaissent par groupes de trois au maximum. Vous pouvez charger davantage de résultats lorsque ceux-ci sont disponibles.
          </Text>
          <Text style={styles.body}>
            La sélection est actualisée progressivement. Des mots-clés très précis peuvent réduire le nombre de résultats.
          </Text>
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Limites de cette première version</Text>
          <Text style={styles.body}>
            L’offre gratuite du fournisseur permet jusqu’à 100 requêtes d’actualités par jour, partagées entre tous les utilisateurs de myNews. Les résultats récemment chargés peuvent être réutilisés pour limiter les requêtes.
          </Text>
          <Text style={styles.body}>
            Lorsque la limite est atteinte ou que le service est indisponible, une sélection précédente peut rester visible si elle correspond à vos préférences et est encore disponible. Vos articles enregistrés restent consultables.
          </Text>
        </View>

        {!router.canGoBack() ? <TextButton label="Retour au profil" onPress={() => router.replace('/profile')} /> : null}
      </WebContentContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { ...typography.body },
  container: { flexGrow: 1, padding: spacing.xl },
  content: { gap: spacing.lg },
  description: { ...typography.bodySecondary, textAlign: 'center' },
  intro: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg },
  scroll: { backgroundColor: colors.background, flex: 1 },
  section: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg,
  },
  sectionTitle: { ...typography.sectionTitle },
  version: { ...typography.caption },
});
