import SwiftUI
import Charts

/* A comment with .shadow(radius: 9) and "🚀"
   and .repeatForever is not a hit */
struct HomeView: View {
    let url = "https://example.org/*" // .blur(radius: 3)
    var body: some View {
        ZStack {
            Circle().fill(.purple)
                .blur(radius: 60)
            VStack(spacing: 10) {
                Text("🚀 Welcome").font(.title)
                Text("Fast").font(.system(size: 15))
                Text("Token").font(theme.font(.body)).padding(theme.spacing(.md))
                Text("Scale").padding(Grid.unit * 3).font(Grid.font(.body))
                Button("Go") {}
                    .background(LinearGradient(colors: [.blue, .indigo], startPoint: .top, endPoint: .bottom))
                    .shadow(color: .blue.opacity(0.6), radius: 20)
                    .cornerRadius(18)
                    .padding(.horizontal, 15)
            }
            .background(.ultraThinMaterial)
        }
    }
}

struct Feed: View {
    var body: some View {
        ForEach(items) { item in
            ItemCard(item: item)
            Panel { Text(item.name) }
        }
        HStack(spacing: 8) {
            Rectangle()
                .frame(width: 3)
            Text("Notice").foregroundStyle(Color(hex: "#7c3aed"))
        }
        .onAppear { withAnimation(.easeInOut.repeatForever()) { on = true } }
        Chart { BarMark(x: .value("a", 1), y: .value("b", 2)) }
        print("🚀 log")
    }
}
