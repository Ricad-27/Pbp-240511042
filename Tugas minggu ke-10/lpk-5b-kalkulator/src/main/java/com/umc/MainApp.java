package com.umc;

import javafx.application.Application;
import javafx.geometry.Insets;
import javafx.geometry.Pos;
import javafx.scene.Scene;
import javafx.scene.control.Button;
import javafx.scene.control.TextField;
import javafx.scene.layout.BorderPane;
import javafx.scene.layout.GridPane;
import javafx.scene.layout.VBox;
import javafx.stage.Stage;

public class MainApp extends Application {

    // State kalkulator
    private double operand1 = 0;
    private String operator = "";
    private boolean newNumber = true;
    private TextField display;

    @Override
    public void start(Stage stage) {
        display = new TextField("0");
        display.setEditable(false);
        display.setAlignment(Pos.CENTER_RIGHT);
        display.setStyle("-fx-font-size: 24px; -fx-padding: 10px;");

        GridPane grid = new GridPane();
        grid.setHgap(8);
        grid.setVgap(8);
        grid.setPadding(new Insets(12));
        grid.setAlignment(Pos.CENTER);

        String[][] tombol = {
                {"C", "±", "÷", "×"},
                {"7", "8", "9", "-"},
                {"4", "5", "6", "+"},
                {"1", "2", "3", "="},
                {"0", "", ".", ""}
        };

        for (int r = 0; r < tombol.length; r++) {
            for (int c = 0; c < tombol[r].length; c++) {
                String label = tombol[r][c];
                if (label.isEmpty()) continue;

                Button btn = new Button(label);
                btn.setPrefSize(70, 60);
                btn.setStyle("-fx-font-size: 18px;");

                if (label.equals("=")) {
                    btn.setStyle("-fx-font-size: 18px; -fx-background-color: #0066cc; -fx-text-fill: white;");
                    btn.setPrefSize(70, 128);
                    GridPane.setRowSpan(btn, 2);
                } else if (label.equals("0")) {
                    btn.setPrefSize(148, 60);
                    GridPane.setColumnSpan(btn, 2);
                } else if (label.equals("C")) {
                    btn.setStyle("-fx-font-size: 18px; -fx-background-color: #e74c3c; -fx-text-fill: white;");
                }

                btn.setOnAction(e -> handleTombol(label));
                grid.add(btn, c, r);
            }
        }

        VBox root = new VBox(12, display, grid);
        root.setPadding(new Insets(16));

        BorderPane pane = new BorderPane(root);
        Scene scene = new Scene(pane, 360, 470);
        stage.setTitle("Kalkulator JavaFX");
        stage.setScene(scene);
        stage.setResizable(false);
        stage.show();
    }

    private void handleTombol(String label) {
        if (label.equals("C")) {
            display.setText("0");
            operand1 = 0;
            operator = "";
            newNumber = true;
            return;
        }

        boolean sedangError = display.getText().startsWith("Error");

        switch (label) {
            case "±":
                if (sedangError) return;
                double v = Double.parseDouble(display.getText());
                display.setText(formatHasil(-v));
                break;
            case "+":
            case "-":
            case "×":
            case "÷":
                if (sedangError) return;
                if (!operator.isEmpty() && !newNumber) {
                    hitung();
                    if (display.getText().startsWith("Error")) return;
                }
                operand1 = Double.parseDouble(display.getText());
                operator = label;
                newNumber = true;
                break;
            case "=":
                if (sedangError || operator.isEmpty()) return;
                hitung();
                operator = "";
                break;
            case ".":
                if (newNumber || sedangError) {
                    display.setText("0.");
                    newNumber = false;
                } else if (!display.getText().contains(".")) {
                    display.appendText(".");
                }
                break;
            default: // angka 0-9
                if (newNumber || sedangError) {
                    display.setText(label);
                    newNumber = label.equals("0");
                } else {
                    display.appendText(label);
                }
        }
    }

    private void hitung() {
        double operand2 = Double.parseDouble(display.getText());
        double hasil = 0;

        switch (operator) {
            case "+":
                hasil = operand1 + operand2;
                break;
            case "-":
                hasil = operand1 - operand2;
                break;
            case "×":
                hasil = operand1 * operand2;
                break;
            case "÷":
                if (operand2 == 0) {
                    display.setText("Error: div by 0");
                    operand1 = 0;
                    operator = "";
                    newNumber = true;
                    return;
                }
                hasil = operand1 / operand2;
                break;
            default:
                return;
        }

        display.setText(formatHasil(hasil));
        newNumber = true;
    }

    private String formatHasil(double nilai) {
        if (nilai == (long) nilai) {
            return String.valueOf((long) nilai);
        }
        return String.valueOf(nilai);
    }

    public static void main(String[] args) {
        launch(args);
    }
}