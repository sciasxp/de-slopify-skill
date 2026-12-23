package app.ui

/** KDoc with .shadow(8.dp) and "🚀" */
@Composable
fun Home(items: List<Item>) {
    val mime = "image/*" // .blur(4.dp)
    val pulse = rememberInfiniteTransition()
    Box(Modifier.size(200.dp).clip(CircleShape).blur(80.dp))
    LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items(items) { item ->
            ElevatedCard(shape = RoundedCornerShape(24.dp)) {
                Text("✨ ${item.name}", fontSize = 15.sp, color = Color(0xFF6650A4))
            }
        }
    }
    Text("Token", Modifier.padding(MaterialTheme.spacing.md), style = MaterialTheme.typography.bodyLarge)
    Text("Zero", Modifier.padding(0.dp), color = Color.Gray)
    Button(
        onClick = {},
        modifier = Modifier.shadow(12.dp, spotColor = Color.Blue).padding(horizontal = 18.dp, vertical = 6.dp),
    ) { Text("Go") }
    Row(Modifier.background(Brush.horizontalGradient(listOf(Purple40, Pink40)))) {
        Box(Modifier.width(4.dp).fillMaxHeight().background(Color.Red))
    }
    Log.d("home", "🚀")
}
