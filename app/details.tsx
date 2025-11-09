import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Dimensions, Image, ScrollView, StyleSheet, Text, View } from "react-native";

interface PokemonDetails {
  name: string;
  sprites: {
    front_default: string;
    back_default: string;
    front_shiny: string;
    back_shiny: string;
    other: {
      "official-artwork": {
        front_default: string;
      }
    }
  };
  types: Array<{
    type: {
      name: string;
    }
  }>;
  height: number;
  weight: number;
  abilities: Array<{
    ability: {
      name: string;
    }
  }>;
  stats: Array<{
    base_stat: number;
    stat: {
      name: string;
    }
  }>;
}

// {"name": "bulbasaur", "url": "https://pokeapi.co/api/v2/pokemon/1/"}


const colorsByType = {
  normal: "#A8A77A",
  fire: "#EE8130",
  water: "#6390F0",
  electric: "#F7D02C",
  grass: "#7AC74C",
  ice: "#96D9D6",
  fighting: "#C22E28",
  poison: "#A33EA1",
  ground: "#E2BF65",
  flying: "#A98FF3",
  psychic: "#F95587",
  bug: "#A6B91A",
  rock: "#B6A136",
  ghost: "#735797",
  dragon: "#6F35FC",
  dark: "#705746",
  steel: "#B7B7CE",
  fairy: "#D685AD"
};

export default function Details() {
  const params = useLocalSearchParams();
  const [pokemon, setPokemon] = useState<PokemonDetails | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const screenWidth = Dimensions.get('window').width;

  useEffect(() => {
    fetchPokemonDetails();
  }, []);

  async function fetchPokemonDetails() {
    try {
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${params.name}`);
      const data = await response.json();
      setPokemon(data);
    } catch (error) {
      console.error("Error fetching pokemon details:", error);
    }
  }

  if (!pokemon) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6B7280" />
      </View>
    );
  }

  const images = [
    pokemon.sprites.other["official-artwork"].front_default,
    pokemon.sprites.front_default,
    pokemon.sprites.back_default,
    pokemon.sprites.front_shiny,
    pokemon.sprites.back_shiny,
  ].filter(Boolean);

  const handleScroll = (event: any) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / screenWidth);
    setCurrentImageIndex(index);
  };

  return (
    <>
      <Stack.Screen 
        options={{
          title: pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1),
        //  color white
          headerTintColor: "#ffffffff",
          headerStyle: {
            // @ts-ignore
            backgroundColor: colorsByType[pokemon.types[0].type.name] + "30",
          },
        }} 
      />
      <ScrollView style={styles.container}>
        <View style={styles.imageContainer}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
          >
            {images.map((image, index) => (
              <Image
                key={index}
                source={{ uri: image }}
                style={[styles.image, { width: screenWidth }]}
                resizeMode="contain"
              />
            ))}
          </ScrollView>
          <View style={styles.pagination}>
            {images.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.paginationDot,
                  index === currentImageIndex && styles.paginationDotActive,
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.infoContainer}>
          <View style={styles.typeContainer}>
            {pokemon.types.map((type) => (
              <Text
                key={type.type.name}
                style={[
                  styles.type,
                  {
                    // @ts-ignore
                    backgroundColor: colorsByType[type.type.name],
                  },
                ]}
              >
                {type.type.name}
              </Text>
            ))}
          </View>

          <View style={styles.statsContainer}>
            <Text style={styles.sectionTitle}>Base Stats</Text>
            {pokemon.stats.map((stat) => (
              <View key={stat.stat.name} style={styles.statRow}>
                <Text style={styles.statLabel}>{stat.stat.name}</Text>
                <View style={styles.statBarContainer}>
                  <View
                    style={[
                      styles.statBar,
                      {
                        width: `${(stat.base_stat / 255) * 70}%`,
                        // @ts-ignore
                        backgroundColor: colorsByType[pokemon.types[0].type.name],
                      },
                    ]}
                  />
                </View>
                <Text style={styles.statValue}>{stat.base_stat}</Text>
              </View>
            ))}
          </View>

          <View style={styles.detailsContainer}>
            <Text style={styles.sectionTitle}>Details</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Height</Text>
              <Text style={styles.detailValue}>{pokemon.height / 10} m</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Weight</Text>
              <Text style={styles.detailValue}>{pokemon.weight / 10} kg</Text>
            </View>
          </View>

          <View style={styles.abilitiesContainer}>
            <Text style={styles.sectionTitle}>Abilities</Text>
            <View style={styles.abilitiesList}>
              {pokemon.abilities.map((ability) => (
                <Text key={ability.ability.name} style={styles.ability}>
                  {ability.ability.name.replace('-', ' ')}
                </Text>
              ))}
            </View>
          </View>
          <View style={styles.footer}>
            <Text style={styles.footerText}>Developed by Srish</Text>
          </View>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: 'transparent',
  },
  footerText: {
    color: '#080808ff',
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    height: 300,
    backgroundColor: 'white',
  },
  image: {
    height: 300,
  },
  pagination: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D1D5DB',
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: '#6B7280',
  },
  infoContainer: {
    padding: 16,
    gap: 24,
  },
  typeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  type: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    textTransform: 'capitalize',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#1F2937',
  },
  statsContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statLabel: {
    width: 100,
    fontSize: 14,
    color: '#4B5563',
    textTransform: 'capitalize',
  },
  statBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    marginHorizontal: 8,
  },
  statBar: {
    height: '100%',
    borderRadius: 4,
  },
  statValue: {
    width: 40,
    fontSize: 14,
    color: '#4B5563',
    textAlign: 'right',
  },
  detailsContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#4B5563',
  },
  detailValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
  abilitiesContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
  },
  abilitiesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  ability: {
    fontSize: 14,
    color: '#1F2937',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    textTransform: 'capitalize',
  },
})